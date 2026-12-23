/* Smoke por DevTools Pipe. Usa somente Node e um Chrome/Edge instalado. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(fs.existsSync);
if(!exe)throw Error('Defina CHROME_PATH para um navegador Chromium.');
const base=path.resolve(__dirname,'..'),out=path.join(base,'evidencia');
fs.mkdirSync(out,{recursive:true});
const resumeProfile=(process.env.PROTO_REABRIR_GUARDIAO||process.env.PROTO_ROTA_SALVA==='1'||process.env.PROTO_CONTINUAR_TALENTO==='1'||process.env.PROTO_PERCURSO_TRES==='1')?process.env.PROTO_PERFIL_DE_TESTE:'';
if(resumeProfile&&!/^cindar-playtest-[a-zA-Z0-9]{6}$/.test(resumeProfile))throw Error('Perfil de teste inválido');
const profile=resumeProfile?path.join(os.tmpdir(),resumeProfile):fs.mkdtempSync(path.join(os.tmpdir(),'cindar-playtest-'));
const gpuFarm=!!process.env.PROTO_ACOES_GPU||process.env.PROTO_CAMINHADA_VALE==='gpu'||process.env.PROTO_GESTOS_VALE==='1';
const proc=spawn(exe,['--headless','--mute-audio',...(process.env.PROTO_MOVEIS||process.env.PROTO_PEIXARIA==='1'||process.env.PROTO_VISIBILIDADE_RUAS==='1'||process.env.PROTO_EDITAR_FAZENDA==='1'?['--allow-file-access-from-files']:[]),...(gpuFarm?['--enable-gpu']:process.env.PROTO_ATLAS_LUNAR==='1'&&process.env.PROTO_RENDER_NATIVO==='1'?[]:['--disable-gpu']),'--disable-background-networking','--disable-extensions','--no-first-run','--disable-sync','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
const waiting=new Map(),errors=[];let counter=0,buf=Buffer.alloc(0),session,stderr='';
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-3000));
proc.on('exit',()=>{for(const f of waiting.values()){clearTimeout(f.timer);f.reject(Error('Navegador encerrou. '+stderr));}waiting.clear();});
proc.stdio[4].on('data',d=>{
  buf=Buffer.concat([buf,d]);let end;
  while((end=buf.indexOf(0))>=0){const msg=JSON.parse(buf.subarray(0,end));buf=buf.subarray(end+1);
    if(msg.id){const cb=waiting.get(msg.id);if(cb){waiting.delete(msg.id);clearTimeout(cb.timer);if(msg.error)cb.reject(Error(msg.error.message));else cb.resolve(msg.result);}}
    if(msg.method==='Page.screencastFrame'&&globalThis.quadroVaalara)globalThis.quadroVaalara(msg.params);
    if(msg.method==='Tracing.dataCollected')require('./ritmo-cenas.cjs').events?.(msg.params.value);
    if(msg.method==='Tracing.tracingComplete')require('./ritmo-cenas.cjs').finish?.();
    if(msg.method==='Runtime.exceptionThrown'){
      const detail=msg.params.exceptionDetails;
      const description=detail.exception?.description||detail.text;
      if(process.argv.includes('--semana-jogavel')&&!errors.length){
        console.error(description,detail.url,detail.lineNumber+1,detail.stackTrace?.callFrames.slice(0,4));
      }
      errors.push(description);
    }
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text+((process.env.PROTO_POSTURA||process.env.PROTO_ATLAS_LUNAR||process.env.PROTO_PINHA||process.env.PROTO_COMBOS_VAALARA||process.env.PROTO_FLUIDEZ)&&msg.params.entry.url?' · '+msg.params.entry.url:''));
  }
});
function c(method,params={},sid=session){const id=++counter;return new Promise((resolve,reject)=>{
  const timeout=process.argv.includes('--semana-jogavel')||process.env.PROTO_ANO_V20==='1'||process.env.PROTO_REPOSICAO_ARCO==='1'||process.env.PROTO_GRAVAR_REBANHO?60000:10000;
  waiting.set(id,{resolve,reject,timer:setTimeout(()=>{waiting.delete(id);reject(Error('Timeout '+method+' '+stderr));},timeout)});
  proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0');
});}
async function evaluate(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
async function until(expr,maxChecks=160){for(let i=0;i<maxChecks;i++){if(await evaluate(expr))return;await sleep(75);}throw Error('Condição ausente · '+expr+' · '+await evaluate('document.body.innerText.slice(-400)')+' · '+errors.join('\n'));}
const click=id=>evaluate('document.querySelector('+JSON.stringify(id)+').click()');
const label=async (name,selector='#panelBody button')=>{const found=await evaluate('(()=>{const b=[...document.querySelectorAll('+JSON.stringify(selector)+')].find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(name)+');if(!b)return false;b.click();return true})()');if(!found)throw Error('Botão ausente · '+name+' · '+await evaluate('document.querySelector("#panelBody").innerText.slice(0,800)'));};
const route=name=>label(name,'#panelBody .linkset button');
const viewport=(w,h)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
async function capture(name,format='webp'){await sleep(220);const shot=await c('Page.captureScreenshot',format==='png'?{format}:{format,quality:82});fs.writeFileSync(path.join(out,name+'.'+format),Buffer.from(shot.data,'base64'));}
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
async function walk(key,ms){
  const code='Key'+key.toUpperCase();
  await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});await sleep(ms);
  await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});
}
async function preview(name){await click('#jump');await label(name);}
async function verifyFountain(){
  // Começa junto à praça em uma cópia isolada; a aproximação e a volta usam o teclado real.
  const cx=634/1250,cy=359/833;
  await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=${cx};s.y=${cy+.061};s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');})()`);
  await evaluate("(()=>{const load=Estado.carregar;Estado.carregar=(...args)=>{const s=load(...args);if(args[0]==='teste')window.fountainWalker=s;return s;};})()");
  await click('#secondary');await label('Retomar a última cópia de teste');await sleep(350);
  async function savePosition(){
    await click('#settings');await label('Salvar agora');await press('Escape','Escape');return stored('teste');
  }
  await walk('w',450);
  const stopped=await savePosition();
  assert.ok(stopped.y*1024>=cy*1024+39&&stopped.y*1024<cy*1024+45,'contato com a borda da fonte da praça');
  await record('volta-na-fonte',async()=>{
    async function walkUntil(key,condition){
      const code='Key'+key.toUpperCase();
      await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
      try{await until(condition,100);}
      finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
    }
    // O corredor entre a bacia e a próxima peça urbana fica a 60–75 px do centro.
    await walkUntil('d','fountainWalker.x>'+ (cx+64/1536));
    await walkUntil('w','fountainWalker.y<'+ (cy-40/1024));
    await walkUntil('a','fountainWalker.x<'+ (cx+8/1536));
  },30);
  const behind=await savePosition();
  assert.ok(behind.y<cy-.028&&Math.abs(behind.x-cx)<.032,'volta na fonte: deslocamento final em pixels '+[Math.round((behind.x-cx)*1536),Math.round((behind.y-cy)*1024)]);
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
  assert.deepEqual(counts,{spells:14,skills:31,light:31,heavy:31,enemyActions:362});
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
  let graphics;
  if(gpuFarm){
    const {gpu}=await c('SystemInfo.getInfo');
    graphics={renderer:gpu.auxAttributes.glRenderer,canvas:gpu.featureStatus['2d_canvas'],compositor:gpu.featureStatus.gpu_compositing,raster:gpu.featureStatus.rasterization};
    console.log(graphics);
  }
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Runtime.enable');await c('Log.enable');await c('Page.enable');await viewport(1280,800);
  if(process.argv.includes('--sprites-padrao'))return require('./lab/sprites-padrao.cjs')({load,evaluate,assert,errors,c,viewport});
  if(process.argv.includes('--saves-longos'))return require('./lab/saves-longos.cjs')({load,evaluate,assert});
  if(process.argv.includes('--semana-jogavel'))return require('./lab/semana-jogavel.cjs')({c,load,evaluate,press,sleep,viewport,errors});
  if(process.env.PROTO_LAB_VISUAL)return require('./lab/visual.cjs')({c,evaluate,until,assert,errors,press,click,label,sleep,viewport,load,preview,stored});
  if(process.env.PROTO_ESPECIALIZACOES)return require('./especializacoes-navegador.cjs')({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL});
  if(process.env.PROTO_POSTURA==='1')return require('./postura-npcs.cjs')({c,evaluate,until,errors,assert,fs,path,base});
  await load();
  if(process.env.PROTO_ENGINE==='1')return require('./engine-navegador.cjs')({c,evaluate,until,assert,errors,viewport,capture,base});
  if(process.env.PROTO_HOSTIS)return require('./hostis-navegador.cjs')({evaluate,viewport,capture,assert,errors,load,click,until,walk});
  if(process.env.PROTO_AURAS27)return require('./auras27.cjs')({c,load,click,press,sleep,viewport,evaluate,capture,until,assert,errors,path,base});
  if(process.env.PROTO_IDENTIDADES)return require('./identidades.cjs')({c,load,click,press,sleep,viewport,evaluate,capture,until,assert,errors,path,base,pathToFileURL});
  if(process.env.PROTO_TRAPS)return require('./armadilhas-navegador.cjs')({evaluate,viewport,capture,assert,errors,load,click,until,walk});
  if(process.env.PROTO_RUN_ESCOLAS)return require('./run-escolas.cjs')({evaluate,until,assert,errors,press,click,sleep,fs,path,out,capture,load,viewport,stored,walk});
  if(process.env.PROTO_COMBOS_VAALARA)return require('./combos-navegador.cjs')({c,evaluate,until,assert,errors,press,click,label,sleep,fs,path,out,viewport,record});
  if(process.env.PROTO_MOBILIDADE==='1')return require('./mobilidade-navegador.cjs')({c,evaluate,until,assert,errors,press,click,label,sleep,fs,path,out});
  if(process.env.PROTO_PULO==='1')return require('./pulo-livre.cjs')({evaluate,until,assert,errors,press,walk,click,sleep});
  if(process.env.PROTO_ACOES_GPU)return require('./acoes-gpu.cjs')({c,evaluate,until,viewport,click,label,press,sleep,assert,errors,fs,path,out,graphics});
  if(process.env.PROTO_PRIMEIRO_ANDAR){
    if(process.env.PROTO_PRIMEIRO_ANDAR==='anterior')
      await evaluate("['observar','parado','antecipar','intervalo'].forEach(k=>delete TaticasInimigos[k])");
    assert.ok(await evaluate(`(()=>{
      const s=Estado.novo();s.intro=-1;s.scene='cave';s.adv.floor=1;s.adv.world=713;s.energy=2;
      Aventura.view(s);
      const f=s.adv.visited[s.adv.run+'-1'];
      for(const e of f.enemies)for(const side of [-1,1]){
        const p={x:e.x+side*85/3072,y:e.y};
        if(!PisoCaverna.clear(p.x,p.y,f.nodes)||!Aventura.sight(s,p,e))continue;
        Object.assign(s,p);
        const tick=Aventura.tick;
        Aventura.tick=(live,dt)=>{window.campanhaTeste=live;return tick(live,dt)};
        return Estado.salvar(s);
      }
    })()`));
    await click('#start');await sleep(4800);
    const result=await evaluate(`(()=>{const s=window.campanhaTeste,a=s?.adv;
      return [a?.clock,s?.energy,s?.hp,a?.visited[a.run+'-1'].enemies.filter(e=>e.pending||e.uses).map(e=>e.type)]})()`);
    console.log(result,errors.slice(0,1));
    assert.ok(result[0]>1&&result[1]>2&&(result[2]<100||result[3].length));
    return;
  }
  if(process.env.PROTO_VISTORIA_CAVERNA)return require('./vistoria-caverna.cjs')({c,load,viewport,evaluate,press,until,sleep,errors,fs,path,out,walk});
  if(process.env.PROTO_FILME_SOM)return require('./filme-som.cjs')({evaluate,press,click,until,assert,errors,c,base,walk,sleep,viewport});
  if(process.env.PROTO_SOM_VAALARA)return require('./som-navegador.cjs')({evaluate,press,click,until,assert,errors,c,base});
  if(process.env.PROTO_VIGIAS)return require('./vigias-cidade.cjs')({c,load,evaluate,viewport,click,label,until,capture,press,sleep,assert,errors});
  if(process.argv.includes('--menu-cache'))return require('./menu-cache.cjs')({load,viewport,evaluate,until,c,assert,errors});
  if(process.argv.includes('--menu-entrada'))return require('./menu-entrada.cjs')({load,viewport,evaluate,until,press,c,assert,errors});
  if(process.env.PROTO_CINCO_SAVES)return require('./cinco-saves-web.cjs')({load,viewport,evaluate,until,assert,errors,click,label});
  if(process.argv.includes('--retratos-elenco'))return require('./retratos-elenco.cjs')({load,viewport,evaluate,until,assert,errors,c,click});
  if(process.argv.includes('--cenas-corvus'))return require('./cenas-corvus-web.cjs')({load,viewport,evaluate,until,assert,errors,c,press});
  if(process.argv.includes('--encontros'))return require('./encontros-web.cjs')({load,viewport,evaluate,until,assert,errors,c,press,click,label});
  if(process.argv.includes('--presenca-familia'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press,presence:true});
  if(process.argv.includes('--familia'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press,family:true});
  if(process.argv.includes('--vida'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press,vida:true});
  if(process.argv.includes('--memoria-moradores'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press,memory:process.argv.includes('--templo')?'templo':process.argv.includes('--arquivo')?'arquivo':'forja'});
  if(process.argv.includes('--pedidos-agua'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press,orders:true});
  if(process.argv.includes('--bairros-brasa'))return require('./bairros-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press});
  if(process.argv.includes('--praca-brasa'))return require('./praca-brasa-web.cjs')({c,load,viewport,evaluate,click,until,sleep,assert,errors,press});
  if(process.argv.includes('--ritmo-fonte'))return require('./ritmo-fonte-web.cjs')({press,load,viewport,evaluate,click,label,until,sleep,assert,errors,capture});
  if(process.argv.includes('--calendario-vinculos'))return require('./calendario-vinculos-web.cjs')({load,viewport,evaluate,until,assert,errors,c,press,click,sleep});
  if(process.env.PROTO_ABERTURA)return require('./abertura-web.cjs')({c,load,viewport,evaluate,press,sleep,until,assert,errors,click});
  if(process.env.PROTO_ENCOSTA)return require('./encosta-web.cjs')({c,load,viewport,evaluate,press,sleep,until,assert,errors,click});
  if(process.env.PROTO_CONVERSA)return require('./conversa-web.cjs')({c,load,viewport,evaluate,press,sleep,until,assert,errors,click});
  if(process.env.PROTO_MOVEIS)return require('./moveis-tres.cjs')({c,load,viewport,evaluate,press,sleep,until,assert,errors});
  if(process.env.PROTO_COZINHA_CABANA)return require('./cozinha-cabana.cjs')({c,load,viewport,evaluate,sleep,until,assert,errors,out,fs,path});
  if(process.env.PROTO_CABANA)return require('./cabana-navegador.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,errors,sleep,walk});
  if(process.env.PROTO_ARTES9)return require('./artes9.cjs')({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL});
  if(process.env.PROTO_APARICOES)return require('./aparicoes.cjs')({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL});
  if(process.env.PROTO_GRIMORIO)return require('./grimorio-navegador.cjs')({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL});
  if(process.env.PROTO_ELENCO)return require('./elenco.cjs')({load,walk,evaluate,out,viewport,capture,click,label,until,sleep,errors});
  if(process.env.PROTO_ARTE_VAALARA)return require('./arte-vaalara.cjs')({evaluate,base,c,viewport,capture,click,label,until,sleep,load,errors,assert});
  if(process.env.PROTO_RURAL13==='1'){await require('./rural-13.cjs')({c,load,viewport,evaluate,click,label,press,walk,capture,until,stored,sleep,assert,errors,base,out});return;}
  if(process.env.PROTO_REVIEW13){await require('./review13.cjs')({c,load,viewport,evaluate,click,label,press,walk,capture,until,stored,sleep,assert,errors,base,out});return;}
  if(process.env.PROTO_DUELOS_R25||process.env.PROTO_DUELOS_R26){await require('./guardiao-r25.cjs')({c,load,evaluate,click,press,walk,until,sleep,record,errors});return;}
  if(process.env.PROTO_COMBATE_R24){await require('./combate-r24.cjs')({c,load,evaluate,click,label,press,walk,until,sleep,capture,record,viewport,errors});return;}
  if(process.env.PROTO_MINIS_R23){await require('./minis-r23.cjs')({load,evaluate,click,label,press,walk,until,c,sleep,capture,record,errors});return;}
  if(process.env.PROTO_DUELOS_R22){await require('./duelos-r22.cjs')({load,evaluate,click,press,walk,until,c,sleep,record,capture,errors});return;}
  if(process.env.PROTO_ESCADA_R21){await require('./escada-r21.cjs')({load,evaluate,click,label,press,until,capture,sleep,errors});return;}
  if(process.env.PROTO_FONTES_XP_R21){await require('./fontes-xp-r21.cjs')({load,evaluate,click,label,press,until,capture,stored,errors});return;}
  if(process.env.PROTO_BANDOS_R21){await require('./bandos-r21-browser.cjs')({load,evaluate,click,label,press,until,record,errors});return;}
  if(process.env.PROTO_COMPARAR_R21){await require('./comparar-armas-r21.cjs')({load,evaluate,click,label,press,c,until,sleep,capture,errors});return;}
  if(process.env.PROTO_ESCORPIAO_R21){await require('./escorpiao-r21-browser.cjs')({load,evaluate,click,c,press,walk,until,record,errors});return;}
  if(process.env.PROTO_VISITA_R21){await require('./visita-r21.cjs')({load,evaluate,click,label,press,until,capture,errors});return;}
  if(process.env.PROTO_XP_ABATE_R21){await require('./xp-abate-r21.cjs')({load,evaluate,click,press,until,capture,errors});return;}
  if(process.env.PROTO_DUELOS_R20){await require('./duelos-guardioes-r20-browser.cjs')({load,evaluate,click,label,press,walk,until,sleep,capture,record,errors});return;}
  if(process.env.PROTO_TOQUE_ARMAS_R20){await require('./alcance-armas-r20-browser.cjs')({load,evaluate,click,until,sleep,c,record,viewport,errors});return;}
  if(process.env.PROTO_TREGUA_R19){await require('./tregua-r19.cjs')({load,evaluate,click,label,press,walk,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_BROTO_R20){await require('./broto-percurso-r20.cjs')({load,evaluate,click,label,press,walk,sleep,until,record,capture,errors});return;}
  if(process.env.PROTO_SAIDA_R20){await require('./saida-guardiao-r20.cjs')({c,load,evaluate,click,label,press,walk,until,sleep,capture,record,viewport,assert,errors});return;}
  if(process.env.PROTO_OFICINA_R19){await require('./oficina-r19.cjs')({load,evaluate,click,label,press,walk,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_MINICHEFES_R19){await require('./minichefes-r19.cjs')({load,evaluate,click,label,press,walk,until,sleep,capture,record,assert,errors});return;}
  if(process.env.PROTO_WYRM_R18){await require('./wyrm-r18.cjs')({load,evaluate,click,label,press,until,sleep,capture,record,assert,errors});return;}
  if(process.env.PROTO_GOLPES_R19){await require('./golpes-perigosos-r19.cjs')({load,evaluate,click,walk,press,sleep,until,record,errors});return;}
  if(process.env.PROTO_ELITES_ROTA_R19){await require('./elites-rota-r19.cjs')({load,evaluate,click,label,press,sleep,until,capture,record,errors});return;}
  if(process.env.PROTO_ELITES_R19){await require('./elites-r19.cjs')({evaluate,errors});return;}
  if(process.env.PROTO_GUARDA_R19){await require('./guarda-direcional-r19.cjs').browser({c,load,evaluate,click,until,viewport,press,errors});return;}
  if(process.env.PROTO_RESPOSTAS_MATRIARCA_R19){await require('./respostas-mergulho-r19.cjs')({evaluate});return;}
  if(process.env.PROTO_FUGA_MATRIARCA_R19){await require('./fuga-matriarca-r19.cjs')({c,load,evaluate,click,press,until,sleep,record,errors});return;}
  if(process.env.PROTO_PROVISOES_R19){await require('./provisoes-r19.cjs')({load,evaluate,click,label,press,until,sleep,capture,errors});return;}
  if(process.env.PROTO_ALERTA_R18){await require('./reacao-a-distancia-r18.cjs').checkChromium({evaluate,errors});return;}
  if(process.env.PROTO_CHEFES_R18){await require('./chefes-r18.cjs')({evaluate,assert,errors,viewport,record,click,label,press,until,sleep});return;}
  if(process.env.PROTO_MANIFESTO_REMESSAS==='1'){await require('./manifesto-remessas.cjs')({load,evaluate,click,label,press,until,viewport,capture,assert,errors});return;}
  if(process.env.PROTO_VESTIGIO_R13==='1'){await require('./vestigio-pos-jogo.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_SAVE_ORIGEM==='1'){
    const slot='cindars-hope.web.v1.campanha';
    const source=fs.readFileSync(path.join(out,'pos-correcoes/campanha-45-r10/partida-final.json'),'utf8');
    await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(source)+')');
    await load();await click('#start');
    const migrated=await stored();assert.equal(migrated.version,2);assert.equal(migrated.adv.floor,92);
    assert.deepEqual(migrated.origin.stores.bag.item_material_stabilized_blackstone,[{kind:'legacy',n:18,basis:0,cap:0}]);
    await click('#brand');
    delete migrated.origin.stores.bag.item_material_stabilized_blackstone;
    await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(JSON.stringify(migrated))+')');
    await load();await until('document.querySelector("#save-summary").textContent.includes("origem desconhecida (18 un.)")');
    await click('#start');await click('#brand');
    for(const raw of ['{"version":99}','{']){
      await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(raw)+')');
      await load();await until('document.querySelector("#start").disabled');
      await click('#start');assert.equal(await evaluate('localStorage.getItem('+JSON.stringify(slot)+')'),raw);
      assert.ok(await evaluate('document.querySelector("#new-title").hidden'));
    }
    assert.deepEqual(errors,[]);console.log('PASS · campanha R10 v1 migrada no botão Continuar, 18 pedras legadas, versão incompatível e JSON truncado preservados no título.');return;
  }
  if(process.env.PROTO_PLANTIO_ORGANICO==='1'){await require('./plantio-organico.cjs')({load,evaluate,click,label,press,capture,until,assert,errors});return;}
  if(process.env.PROTO_RECUPERACAO_LOTADA==='1'){await require('./recuperacao-lotada.cjs')({load,evaluate,assert,errors});return;}
  if(process.env.PROTO_THALINDRA_R1==='1'){await require('./thalindra-r1.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_NIMBLE_ORGANICO==='1'){await require('./nimble-organico.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_INCUBADORA==='1'){await require('./incubadora-nimble.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_CORPO_R3==='1'){await require('./corpo-r3.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_YAEL_ORGANICA==='1'){await require('./yael-organica.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_VINDIMA==='1'){await require('./vindima-organica.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_CHAVES_COMERCIO==='1'){await require('./chaves-comercio.cjs')({load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_SAEL_R9){await require('./sael-r9.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep});return;}
  if(process.env.PROTO_PROTEGER_R12){await require('./epilogo-proteger-chromium.cjs')({load,evaluate,click,label,press,until,viewport,assert,errors});return;}
  if(process.env.PROTO_USAR_R14){await require('./epilogo-usar-chromium.cjs')({load,evaluate,click,label,press,until,viewport,assert,errors});return;}
  if(process.env.PROTO_CARGA_R17){await require('./disparo-direcional-r17.cjs')({c,evaluate,click,label,press,until,viewport,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_ARCO_R16){await require('./arco-carga-chromium.cjs')({evaluate,click,label,press,until,viewport,assert,errors,sleep});return;}
  if(process.env.PROTO_FOCO_R14){await require('./foco-lunar-chromium.cjs')({load,evaluate,click,label,press,until,viewport,assert,errors});return;}
  if(process.env.PROTO_OVELHA_R12){await require('./ovelha-r12.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_LUAS_R13){await require('./luas-r13.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_BAU_R13){await require('./bau-r13.cjs')({c,load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_VEUS_R14){await require('./veus-r14.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_RECUO_R16){await require('./recuo-r16.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep});return;}
  if(process.env.PROTO_BARREIRA_R16){await require('./barreira-chromium-r16.cjs')({load,evaluate,click,label,press,until,viewport,assert,errors,capture});return;}
  if(process.env.PROTO_BANDO_INICIO_R18){await require('./inicio-bando-r18.cjs')({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_INICIO_R18){await require('./inicio-r18.cjs')({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_INICIANTE_R16){await require('./iniciante-r16.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_GRUTA_R18){await require('./gruta-r18.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_BARRACA_R18){await require('./barraca-r18.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_ORLAN_R17){await require('./orlan-r17.cjs')({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_SKILLS_TOQUE_R17){await require('./skills-toque-r17.cjs')({c,load,evaluate,click,label,until,viewport,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_ALVO_R17){await require('./alvo-bando-r17.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_GUARDIOES_R16){await require('./travessia-101-r16.cjs')({load,evaluate,click,label,press,walk,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_ESTALAGEM_R15){await require('./estalagem-r15.cjs')({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_CONFLUENCIA_R15){await require('./confluencia-chromium.cjs')({load,evaluate,click,label,press,until,viewport,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_CINDRATHEL_R15){await require('./cindrathel-chromium-r15.cjs')({evaluate,click,label,press,until,viewport,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_ALQUIMIA_R10){await require('./alquimia-r10.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep});return;}
  if(process.env.PROTO_ARMADURA_R8){await require('./armadura-r8.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_ESTOQUE_R8){await require('./estoque-r8.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_REPARO_R7){await require('./reparo-r7.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_FORJA_TEXTO){await require('./forja-texto.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_FORJA_ORGANICA==='1'){await require('./forja-organica.cjs')({load,evaluate,click,label,press,until,capture,assert,errors,sleep});return;}
  if(process.env.PROTO_VENDA_LOTE==='1'){await require('./venda-lote-mobile.cjs')({c,viewport,load,evaluate,click,label,press,until,capture,assert,errors});return;}
  if(process.env.PROTO_REABRIR_GUARDIAO){await require('./reabrir-guardiao.cjs').run({load,evaluate,label,assert,errors,chromePid:proc.pid,profile});return;}
  if(process.env.PROTO_REPOSICAO_ARCO==='1'){
    const run=require('./reposicao-arco.cjs'),rows=await evaluate(`(${run})(Estado,Aventura)`);
    console.log(JSON.stringify(rows));
    assert.deepEqual(rows.map(r=>r.gold),[45,45,0,0,0,45,25,25]);
    assert.deepEqual(rows.map(r=>r.bag),[9,8,0,0,0,8,18,18]);
    assert.ok(rows[2].dead&&rows[2].corpse.arrows===8&&rows[4].corpse&&rows[7].weapon==='weapon_bow_basic'&&rows[7].quiver==='item_ammo_arrow_wood');
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'pos-correcoes/reposicao-arco.json'),JSON.stringify(rows,null,2));return;
  }
  if(process.env.PROTO_PREPARO_MAGIAS==='1'){
    const measure=require('./preparo-magias.cjs');
    const rows=await evaluate(`Object.keys(AventuraDados.spells).map(id=>(${measure})(Aventura,AventuraDados,id))`);
    for(const row of rows){
      assert.equal(row.atInput,row.castTime===0,row.id);assert.equal(row.before,row.castTime===0,row.id);assert.ok(row.after,row.id);
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'pos-correcoes/preparo-magias-chromium.json'),JSON.stringify(rows,null,2));
    console.log('Chromium · '+rows.length+' magias verificadas.');return;
  }
  if(process.env.PROTO_TECLA_DERROTA_R23==='1'){
    const dir=path.join(out,'pos-correcoes/campanha-45-r23');
    const save=fs.readFileSync(path.join(dir,'arco-68-filacterio.json'),'utf8');
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(save)+')');
    await load();await click('#start');
    await until("document.querySelector('#shade').dataset.panel==='corpse'&&!document.querySelector('#shade').hidden",1800);
    const position=await evaluate('(()=>{const s=Estado.carregar("campanha");return {floor:s.adv.floor,run:s.adv.run,hp:s.hp};})()');
    await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',code:'ArrowLeft',bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowLeft',code:'ArrowLeft',bubbles:true,cancelable:true}))");
    await sleep(100);assert.equal(await evaluate("document.querySelector('#shade').dataset.panel"),'corpse');assert.deepEqual(errors,[]);
    await label('Despertar na Fonte');await sleep(200);assert.deepEqual(errors,[]);
    const restored=await evaluate('(()=>{const s=Estado.carregar("campanha");return {scene:s.scene,hp:s.hp,run:s.adv.run};})()');
    assert.equal(restored.scene,'town');assert.ok(restored.hp>0);
    fs.writeFileSync(path.join(dir,'tecla-durante-derrota.json'),JSON.stringify({source:'arco-68-filacterio.json',position,preservedModal:'corpse',restored,errors},null,2));
    console.log('PASS · recuo recebido na tela de derrota e despertar na Fonte');return;
  }
  if(process.env.PROTO_CAMPANHA_45==='1'){await require('./campanha-45.cjs')({load,press,click,label,evaluate,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_CARAVANA_ORGANICA==='1'||process.env.PROTO_TORNEIO_ORGANICO==='1'){await require('./caravana-organica.cjs')({c,viewport,load,evaluate,click,label,press,sleep,capture,until,assert,errors,tournament:process.env.PROTO_TORNEIO_ORGANICO==='1'});return;}
  if(process.env.PROTO_FESTA_COMBATE==='1'){await require('./festa-combate.cjs')({viewport,load,evaluate,click,label,press,sleep,capture,until,assert,errors});return;}
  if(process.env.PROTO_FLUIDEZ==='1'){await require('./fluidez-locomocao.cjs')({viewport,load,evaluate,click,label,until,assert,errors});return;}
  if(process.env.PROTO_DUAS_ABAS==='1'){await require('./duas-abas.cjs')({c,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_CONTINUAR_TALENTO==='1'){await require('./continuar-talento.cjs')({load,press,click,label,until,evaluate,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_ROTA_SALVA==='1'){await require('./rota-combate-salva.cjs')({press,click,label,evaluate,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_TALENTO_FINAL==='1'){await require('./campanha-talento-final.cjs')({load,press,click,label,until,evaluate,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_MAGIA_ORGANICA==='1'){await require('./campanha-magia-organica.cjs')({load,press,until,evaluate,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_ARCO_ORGANICO==='1'){await require('./campanha-arco-organico.cjs')({click,label,press,until,evaluate,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_ESPADA_ORGANICA==='1'){await require('./campanha-espada-organica.cjs')({click,label,press,evaluate,load,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_PIP_ORGANICO==='1'){await require('./campanha-pip-organico.cjs')({click,label,press,evaluate,load,until,sleep,assert,errors});return;}
  if(process.env.PROTO_TOVIN_ORGANICO==='1'){await require('./campanha-tovin-organico.cjs')({click,label,press,evaluate,load,until,sleep,assert,errors});return;}
  if(process.env.PROTO_COLHEITA_ORGANICA==='1'){await require('./colheita-queijaria-organica.cjs')({click,label,press,evaluate,load,until,capture,assert,errors});return;}
  if(process.env.PROTO_HISTORIA_ORGANICA==='1'){await require('./historia-inicial-organica.cjs')({click,label,press,evaluate,load,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_TRES_ESTILOS==='1'){await require('./tres-estilos.cjs')({load,evaluate,click,label,press,sleep,capture,until,assert,errors});return;}
  if(process.env.PROTO_SAQUE_LOTADO==='1'){await require('./saque-lotado.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_MINERACAO_ORGANICA==='1'){await require('./mineracao-organica.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_RETORNO_CAMPANHA==='1'){await require('./retorno-campanha.cjs')({load,evaluate,click,label,press,until,assert,errors});return;}
  if(process.env.PROTO_CRIATURAS==='1'){await require('./criaturas-no-navegador.cjs')({c,load,evaluate,viewport,click,label,until,record,assert,errors});return;}
  if(process.env.PROTO_CONTROLES_TOQUE==='1'){await require('./controles-toque.cjs')({c,load,viewport,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_INVESTIDA_TOQUE_R23==='1'){await require('./investida-toque-r23.cjs')({c,load,viewport,evaluate,click,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_NOVA_R24){await require('./nova-r24.cjs')({load,evaluate,click,press,walk,until,assert,errors});return;}
  if(process.env.PROTO_ISCA_R25){await require('./isca-r25.cjs')({c,load,evaluate,click,walk,sleep,until,record,errors,assert});return;}
  if(process.env.PROTO_OSSOS_R29){await require('./ossos-r29.cjs').browser({load,evaluate,click,until,record,sleep,assert,errors});return;}
  if(process.env.PROTO_MAPA_POSES){await require('./mapa-poses-criaturas.cjs')({load,evaluate,c,viewport,until,sleep,assert,errors});return;}
  if(process.env.PROTO_VIGOR_R39){await require('./vigor-cerco-r39.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.argv.includes('--fundamentais'))return require('./fundamentais-web.cjs')({load,evaluate,click,label,press,until,sleep,assert,errors,capture,c,viewport});
  if(process.argv.includes('--familiares'))return require('./familiares-chromium.cjs')({load,evaluate,assert,errors,viewport,capture,click,label,until,press,sleep,c});
  if(process.argv.includes('--mochila-direta'))return require('./mochila-direta-chromium.cjs')({load,evaluate,assert,errors,viewport,capture,click,label,until,press,sleep,c});
  if(process.argv.includes('--marciais'))return require('./marciais-chromium.cjs')({load,evaluate,assert,errors,viewport,capture,click,label,until,press,sleep});
  if(process.argv.includes('--patentes'))return require('./patentes-chromium.cjs')({load,evaluate,assert,errors,viewport,capture,click,label,until});
  if(process.argv.includes('--senya'))return require('./senya-chromium.cjs')({load,evaluate,assert,errors,viewport,click,label,until,capture,sleep,c});
  if(process.argv.includes('--empunhadura'))return require('./empunhadura-chromium.cjs')({load,evaluate,assert,errors,viewport,click,label,until,capture,press,sleep,c});
  if(process.argv.includes('--coleta-corte'))return require('./coleta-corte.cjs')({load,evaluate,assert,errors,out,viewport,click,label,until,capture,press,sleep});
  if(process.argv.includes('--rumos'))return require('./rumos-criaturas.cjs')({load,evaluate,assert,errors,out,viewport,click,label,until,capture});
  if(process.argv.includes('--nivel'))return require('./nivel-chromium.cjs')({load,evaluate,click,label,until,sleep,assert,errors,capture,c,viewport});
  if(process.argv.includes('--rodas'))return require('./rodas-chromium.cjs')({load,evaluate,click,label,until,sleep,assert,errors,capture,c,viewport});
  if(process.argv.includes('--passagens')){await require('./passagens-chromium.cjs')({load,evaluate,click,label,press,until,sleep,assert,errors,capture,c,viewport});return;}
  if(process.argv.includes('--descobertas')){await require('./descobertas-chromium.cjs')({load,evaluate,click,label,press,until,sleep,assert,errors,capture,c,viewport});return;}
  if(process.env.PROTO_MECANISMOS_CAVERNA){await require('./mecanismos-caverna-chromium.cjs')({load,evaluate,click,label,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_PROVISOES_R38){await require('./provisoes-retirada-r38.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_RETIRADA_R37){await require('./momento-retirada-r37.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_ARMAS_R36){await require('./tres-armas-r36.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_CURA_R35){await require('./cura-limiar-r35.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_INTERVALO_R36){await require('./intervalo-r36.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_POS_ANCIAO_R38){await require('./pos-anciao-r38.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_COLHEITA_R37){await require('./colheita-r37.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_ESTRATEGIAS_R34){await require('./estrategias-vigor-r34.cjs')({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_VIGOR_R33){await require('./vigor-guardiao-r33.cjs')({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_RECUO_R32){await require('./reabastecer-guardiao-r32.cjs')({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_COMPARACAO_R31){await require('./comparacao-r31.cjs')({load,evaluate,c,click,press,walk,until,sleep,assert,errors});return;}
  if(process.env.PROTO_TALHO_R30){await require('./talho-r30.cjs')({load,evaluate,c,click,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_CASCATA_R30){await require('./cascata-r30.cjs')({load,evaluate,c,click,label,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_FUGA_TOQUE_R30){await require('./fuga-toque-r30.cjs')({load,evaluate,c,click,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_FUGA_R29){await require('./fuga-corredor-r29.cjs')({load,evaluate,c,click,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_BANDO95_R28){await require('./bando95-r28.test.cjs').browser({load,evaluate,assert,errors});return;}
  if(process.env.PROTO_CURA_R28){await require('./cura-replay-r28.cjs')({load,evaluate,assert,errors});return;}
  if(process.env.PROTO_DUELO){await require('./duelo-chefes.test.cjs').browser({click,press,until,load,evaluate,assert,errors,capture});return;}
  if(process.env.PROTO_APARAR_R27){await require('./aparar-espelhado-r27.test.cjs').browser({c,click,press,until,load,evaluate,assert,errors});return;}
  if(process.env.PROTO_MAGA_R27){await require('./maga-andar80-r27.cjs')({c,load,evaluate,click,press,sleep,until,assert,errors});return;}
  if(process.env.PROTO_PROVISOES_R26){await require('./provisoes-r26.cjs')({load,evaluate,click,press,sleep,until,assert,errors});return;}
  if(process.env.PROTO_ATALHO_R26){await require('./atalho-estoque-r26.cjs')({load,viewport,evaluate,click,until,capture,assert,errors});return;}
  if(process.env.PROTO_MONTANTE_R26){await require('./montante-r26.cjs')({load,evaluate,click,walk,sleep,until,record,errors,assert});return;}
  const creatureTrials=require('./cinzas-r27.cjs');
  if(creatureTrials.requestedTrial()){
    await creatureTrials({c,load,evaluate,click,press,walk,sleep,until,record,errors,assert});return;
  }
  if(process.env.PROTO_MAPA_VAALARA==='1'){await require('./mapa-vaalara.cjs')({c,load,viewport,evaluate,click,until,press,stored,capture,assert,errors});return;}
  if(process.env.PROTO_DIARIO_MISSOES==='1'){await require('./diario-missoes.cjs')({load,viewport,evaluate,click,until,press,stored,capture,assert,errors});return;}
  if(process.env.PROTO_MENU_HABILIDADES==='1'){await require('./menu-habilidades.cjs')({c,load,viewport,evaluate,click,label,until,press,stored,capture,assert,errors});return;}
  if(process.env.PROTO_IDIOMAS==='1'){await require('./idiomas.cjs')({load,evaluate,click,label,until,assert,errors});return;}
  if(process.env.PROTO_MOCHILA_BILINGUE==='1'){await require('./mochila-bilingue.cjs')({load,viewport,evaluate,click,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_CADERNO==='1'){await require('./caderno.cjs')({load,viewport,evaluate,click,press,capture,until,assert,errors});return;}
  if(process.env.PROTO_RECORTE_MATRIZ==='1'){await require('./recorte-matriz.cjs')({base,out,evaluate,assert,errors});return;}
  if(process.env.PROTO_REFINO==='1'){await require('./refino-dornecia.cjs')({c,load,viewport,evaluate,click,label,press,walk,capture,until,stored,sleep,assert,errors});return;}
  if(process.env.PROTO_PERCURSO_TRES)return require('./percurso-tres-modos.cjs')({c,load,viewport,evaluate,press,until,sleep,stored,errors});
  if(process.env.PROTO_FOCO_MAPA)return require('./foco-mapa.cjs')({evaluate,until,stored,assert,errors});
  if(process.env.PROTO_TOQUE_RURAL_CONTROLE==='1')return require('./toque-rural-controle.cjs')({c,load,viewport,evaluate,until,sleep,assert,errors});
  if(process.env.PROTO_PARIDADE_CONTROLE)return require('./paridade-controle.cjs')({c,load,viewport,evaluate,press,until,sleep,stored,assert,errors});
  if(process.env.PROTO_FOCO_CONTROLE)return require('./foco-controle.cjs')({c,load,viewport,evaluate,click,press,until,sleep,assert,errors});
  if(process.env.PROTO_RODAS_PAD)return require('./rodas-pad.cjs')({c,load,viewport,evaluate,until,assert,errors});
  if(process.env.PROTO_CONTROLES)return require('./controles-campanha.cjs')({c,load,viewport,evaluate,click,press,stored,capture,until,sleep,assert,errors});
  if(process.env.PROTO_VASOS)return require('./vasos-vale.cjs')({c,evaluate,viewport,load,click,press,until,sleep,capture,assert,errors,fs,path,out});
  if(process.env.PROTO_CAMINHADA_VALE)return require('./caminhada-vale.cjs')({graphics,fs,path,base,out,c,evaluate,until,viewport,click,press,sleep,capture,assert,errors});
  if(process.env.PROTO_FPS_CAMPO)return require('./fps-campo.cjs')({c,evaluate,load,click,until,sleep,assert,errors,fs,path,out,viewport});
  if(process.env.PROTO_CLIQUE_DIRETO)return require('./clique-direto.cjs')({c,evaluate,load,click,label,until,sleep,stored,assert,errors,viewport});
  if(process.env.PROTO_VARREDURA)return require('./varredura-vale.cjs')({c,evaluate,load,click,press,until,sleep,assert,errors,fs,path,out,viewport,capture});
  if(process.env.PROTO_TELAS_VALE)return require('./telas-vale.cjs')({fs,path,base,out,c,evaluate,until,viewport,click,press,sleep,assert,errors});
  if(process.env.PROTO_MARCAS)return require('./marcas-vaalara.cjs')({c,sleep,load,viewport,evaluate,click,press,capture,assert,errors,frameIntervals});
  if(process.env.PROTO_HUD_HEROI)return require('./hud-heroi.cjs')({c,sleep,load,viewport,evaluate,click,press,capture,assert,errors});
  if(process.env.PROTO_FOLIO)return require('./folio.cjs')({c,sleep,load,viewport,evaluate,click,press,stored,capture,until,assert,errors});
  if(process.env.PROTO_FICHA_VAALARA==='1'){await require('./ficha-vaalara.cjs')({c,load,viewport,evaluate,click,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_OFICINA_RECEITAS==='1'){await require('./oficina-receitas.cjs')({load,viewport,evaluate,click,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_BAU_PILHAS==='1'){await require('./bau-pilhas.cjs')({load,viewport,evaluate,click,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_VENDA_PILHAS==='1'){await require('./loja-venda-pilhas.cjs')({load,viewport,evaluate,click,label,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_ECONOMIA_R22==='1'){await require('./economia-cura-r22.cjs')({load,viewport,evaluate,click,label,press,stored,until,assert,errors});return;}
  if(process.env.PROTO_FESTIVAL_R22==='1'){await require('./festival-caravana-r22.cjs')({load,evaluate,click,label,press,walk,until,stored,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_MIRELA_R23==='1'){await require('./mirela-r23.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_SAFRA_CURA_R24==='1'){await require('./safra-cura-r24.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_NIVEL65_R24==='1'){await require('./nivel65-r24.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_RESGATE_R26==='1'){await require('./resgate-r26.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_ANO_NOVO_R31==='1'){await require('./ano-novo-r31.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_OVOS_R32==='1'){await require('./ovos-r32.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_MINA_R33==='1'){await require('./cristal-r33.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_FERREIRO_R34==='1'){await require('./ferreiro-r34.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_RIVAIS_R35==='1'){await require('./rivais-r35.cjs')({evaluate,assert,errors});return;}
  if(process.env.PROTO_CENOURA_R30==='1'){await require('./cenoura-r30.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_OZZRA_R29==='1'){await require('./ozzra-r29.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_IDIOMA_TUNICA_R28==='1'){await require('./idioma-tunica-r28.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_TUNICA_R28==='1'){await require('./tunica-r28.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_POCOES_R28==='1'){await require('./pocoes-r28.cjs')({load,evaluate,click,label,press,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_OFERENDA_R27==='1'){await require('./oferenda-r27.cjs')({load,evaluate,click,label,press,c,until,assert,errors,capture,sleep});return;}
  if(process.env.PROTO_LA_R27==='1'){await require('./tecido-r27.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_LUAS_R26==='1'){await require('./luas-r26.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_MANA_R25==='1'){await require('./mana-r25.cjs')({load,evaluate,click,label,press,until,assert,errors,capture});return;}
  if(process.env.PROTO_INPUT_GOLPES_R39==='1'){await require('./controles-golpes-r39.cjs')({load,evaluate,click,press,until,sleep,assert,errors});return;}
  if(process.env.PROTO_GOLPES_R39==='1'){await require('./galeria-golpes-r39.cjs')({c,evaluate,until,assert,errors});return;}
  if(process.env.PROTO_ESCALA_R39==='1'){await require('./escala-visual-r39.cjs')({c,evaluate,viewport,until,capture,assert});return;}
  if(process.env.PROTO_PESCA_R39==='1'){await require('./pesca-fisgada-r39.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_PESCA_R25==='1'){await require('./pesca-sael-r25.cjs')({load,evaluate,click,label,press,until,assert,errors,sleep,capture});return;}
  if(process.env.PROTO_LOJA_COMPARAR==='1'){await require('./loja-comparar.cjs')({c,load,viewport,evaluate,click,label,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_COMPARAR_ITENS==='1'){await require('./comparar-itens.cjs')({load,viewport,evaluate,click,label,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_CONVIVIO_FAZENDA==='1'){await require('./convivio-fazenda.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,assert,errors});return;}
  if(process.env.PROTO_ALVOS_FAZENDA==='1'){await require('./alvos-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,stored,assert,errors});return;}
  if(process.env.PROTO_GALINHEIRO_FAZENDA==='1'){await require('./galinheiro-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,capture,stored,assert,errors});return;}
  if(process.env.PROTO_ANO_RURAL==='1'){await require('./ano-rural.cjs')({load,viewport,evaluate,click,label,press,until,stored,capture,assert,errors,c,fs,out,path});return;}
  if(process.env.PROTO_NOITES_NYX==='1'){await require('./noites-nyx.cjs')({load,viewport,evaluate,click,label,press,until,stored,capture,assert,errors});return;}
  if(process.env.PROTO_ATLAS_LUNAR==='1'){await require('./atlas-lunar.cjs')({viewport,evaluate,click,label,until,capture,sleep,c,assert,errors});return;}
  if(process.env.PROTO_ATMOSFERA_RURAL==='1'){await require('./atmosfera-rural.cjs')({viewport,evaluate,click,label,until,capture,sleep,c,assert,errors});return;}
  if(process.env.PROTO_TERRENO_FAZENDA==='1'||process.env.PROTO_GESTOS_VALE==='1'){await require('./terreno-navegador.cjs')({load,viewport,evaluate,press,click,label,until,capture,stored,sleep,c,assert,errors,fs,path,out});return;}
  if(process.env.PROTO_TEMPORADA_FAZENDA==='1'){await require('./temporada-navegador.cjs')({load,viewport,evaluate,press,click,label,until,capture,stored,assert,errors,fs,path,out});return;}
  if(process.env.PROTO_REBANHO_FAZENDA==='1'){await require('./rebanho-navegador.cjs')({fs,path,out,c,load,viewport,evaluate,press,click,label,until,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_VISUAL_FAZENDA==='1'){await require('./visual-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,capture,sleep,assert,errors});return;}
  if(process.env.PROTO_OBRAS_FAZENDA==='1'){await require('./obras-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,stored,capture,assert,errors});return;}
  if(process.env.PROTO_ANEXOS_FAZENDA==='1'){await require('./anexos-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,stored,capture,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_ESCALA_VALE==='1'){await require('./escala-vale.cjs')({load,c,viewport,evaluate,click,label,until,assert,errors});return;}
  if(process.env.PROTO_ESCALA_CAVERNA==='1'){await require('./escala-caverna.cjs')({load,c,viewport,evaluate,click,label,until,assert,errors,sleep,record,fs,path,out});return;}
  if(process.env.PROTO_PASSEIOS==='1'){await require('./passeios-urbanos.cjs')({c,load,evaluate,viewport,click,label,until,capture,out,path,fs,assert,errors});return;}
  if(process.env.PROTO_CIRCUITO_FAZENDA==='1'){await require('./circuito-fazenda.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,record,assert,errors});return;}
  if(process.env.PROTO_CIRCUITO==='1'){await require('./circuito-cidade.cjs')({c,viewport,load,evaluate,click,label,until,sleep,press,assert,errors,out,path,fs});return;}
  if(process.env.PROTO_ALCANCE_CIDADE==='1'){await require('./alcance-cidade.cjs')({c,viewport,load,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_EDITAR_FAZENDA==='1'){await require('./editar-fazenda.cjs')({c,viewport,load,evaluate,press,click,label,until,assert,errors,out,fs,path});return;}
  if(process.env.PROTO_EDITAR_CIDADE==='1'){await require('./editar-cidade.cjs')({viewport,load,evaluate,click,label,until,press,assert,errors});return;}
  if(process.env.PROTO_VISIBILIDADE_RUAS==='1'){await require('./visibilidade-ruas.cjs')({c,viewport,load,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_PEIXARIA==='1'){await require('./travessia-peixaria.cjs')({c,viewport,load,evaluate,click,label,until,record,assert,errors});return;}
  if(process.env.PROTO_WISP==='1'){await verifyWispTelegraph();return;}
  if(process.env.PROTO_FUNGOS_GELO==='1'){await verifyFungusAndIce();return;}
  if(process.env.PROTO_MINA==='1'){await verifyStoneMine();return;}
  if(process.env.PROTO_ESCADAS==='1'){await require('./escadas-caverna.cjs')({c,load,viewport,evaluate,press,click,label,until,sleep,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_RELEVO==='1'){await verifyRelief();return;}
  if(process.env.PROTO_BIOMAS==='1'){await verifyBiomes();return;}
  if(process.env.PROTO_ENCONTROS==='1'){await require('./encontros-caverna.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,sleep,record,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_GOLPES==='1'){await verifyCombatViewer();return;}
  if(process.env.PROTO_FEIRA_LARGURA==='1'){await require('./tres-na-feira.cjs')({viewport,fs,path,out,evaluate,click,label,until,c,record,capture,assert,errors});return;}
  if(process.env.PROTO_COMPONENTES==='1'){await verifyTownPieces();return;}
  if(process.env.PROTO_RUAS==='1'){await verifyAvenues();return;}
  if(process.env.PROTO_CORPOS==='1'){await verifyStreetContact();return;}
  if(process.env.PROTO_FESTA==='1'){await verifyTownFestival();return;}
  if(process.env.PROTO_PISO_FAZENDA==='1'){await require('./piso-fazenda.cjs')({c,viewport,load,evaluate,click,label,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_CONTATO_CAMPO==='1'){await require('./contato-campo.cjs')({viewport,out,fs,path,c,load,evaluate,click,label,until,record,sleep,errors,assert});return;}
  if(process.env.PROTO_DOCUMENTOS==='1'){await require('./documentos-cidade.cjs')({load,evaluate,viewport,click,label,until,press,stored,capture,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_PRACA_ARTE==='1'||process.env.PROTO_CAMAS==='1'){await require('./percursos-navegador.cjs')({c,viewport,load,evaluate,click,label,until,capture,fs,path,out,assert,errors,sleep});return;}
  if(process.env.PROTO_SONO_JOGO==='1'){await require('./sono-jogo.cjs')({viewport,load,evaluate,click,label,until,capture,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_ATLAS_FAUNA==='1'){await require('./atlas-fauna.cjs')({c,viewport,evaluate,click,label,until,assert,errors,fs,path,out});return;}
  if(process.env.PROTO_RUA_QUINTAL==='1'){await require('./rua-quintal.cjs')({c,load,viewport,evaluate,click,label,until,assert,errors,sleep,fs,path,out,walk});return;}
  if(process.env.PROTO_FAUNA==='1'){await require('./harmonia-fauna.cjs')({c,load,viewport,evaluate,click,label,until,assert,errors,sleep,fs,path,out});return;}
  if(process.env.PROTO_HARMONIA==='1'){await require('./harmonia.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,assert,errors,sleep,walk,fs,path,out});return;}
  if(process.env.PROTO_GESTOS_CAMPO==='1'){await require('./gestos-campo.cjs')({c,load,viewport,evaluate,press,click,label,until,assert,errors,sleep,fs,path,out});return;}
  if(process.env.PROTO_PINHA==='1'){await require('./pinha.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,assert,errors,sleep});return;}
  if(process.env.PROTO_AFLORAMENTOS==='1'){await require('./afloramentos.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,assert,errors,sleep,walk,fs,path,out});return;}
  if(process.env.PROTO_CHEGADAS==='1'){await require('./chegadas.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,fs,path,out,assert,errors,sleep,walk});return;}
  if(process.env.PROTO_INTERIORES_JOGO==='1'){await require('./interiores-jogo.cjs')({c,load,viewport,evaluate,press,click,label,until,capture,fs,path,out,assert,errors,sleep,walk});return;}
  if(process.env.PROTO_CASAS==='1'){await verifyTownInteriors();return;}
  if(process.env.PROTO_MORADORES==='1'){await verifyTownConversations();return;}
  await verifyFountain();
  await capture('titulo');await viewport(412,780);await capture('titulo-412');
  await press('ArrowDown','ArrowDown');assert.equal(await evaluate('document.activeElement.id'),'title-language');
  await press('Tab','Tab');assert.equal(await evaluate('document.activeElement.id'),'secondary');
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
  await press('m','KeyM');await route('Cindar’s Hope');assert.equal((await stored()).scene,'town');
  await press('j','KeyJ');await click('[data-quest-id="quest_first_supplies_for_cindar"]');await click('#quest-action');assert.ok((await stored()).village.quests.quest_first_supplies_for_cindar);await press('Escape','Escape');
  await press('m','KeyM');await label('Mercado');await until('document.querySelector("#panelTitle").textContent==="Mercado"&&!document.querySelector("#shade").hidden');
  await label('Aguardar 1 hora');await label('Vender da mochila');const money=(await stored()).gold;
  await click('.sale-stack:has(input[aria-label*="Semente de trigo"]) .sale-step button:nth-child(3)');await click('#market-sell-confirm');
  assert.ok((await stored()).gold>money);await press('Escape','Escape');
  await press('m','KeyM');await route('Fazenda');await press('m','KeyM');await route('Caverna');
  await press('m','KeyM');await label('Preparar combate');
  await until('document.querySelector("#shade").dataset.panel==="battle"&&!document.querySelector("#shade").hidden');
  await press('Escape','Escape');
  if(await evaluate('!document.querySelector("#shade").hidden'))await press('Escape','Escape');
  const beforeCombat=await stored();
  await record('combate',async()=>{await sleep(280);await press('f','KeyF');await sleep(340);await press('q','KeyQ');await sleep(240);await press(' ','Space');});
  const afterCombat=await stored();
  for(const action of [beforeCombat.adv.spell,'weapon','dodge']){
    assert.ok(afterCombat.adv.cooldowns[action]>(beforeCombat.adv.cooldowns[action]||0),'Comando de combate na caverna: '+action);
  }
  // O checkpoint e o evento de saída precisam observar o mesmo instante do combate.
  await click('#settings');await label('Salvar agora');const checkpoint=await stored();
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
  const shelf='#panelBody [data-pair-source="shop"]';
  const offers=await evaluate('Array.from(document.querySelectorAll('+JSON.stringify(shelf)+'),card=>card.dataset.pairItem)');
  for(const id of offers){
    await click(shelf+'[data-pair-item="'+id+'"]');
    if(await evaluate('!!document.querySelector("[data-shop-buy]:not(:disabled)")'))break;
    await click('#panelBody .market-back');
  }
  const before=await stored('teste');await click('[data-shop-buy]:not(:disabled)');
  assert.ok((await stored('teste')).gold<before.gold);await press('Escape','Escape');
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
  await click('#journal');await evaluate('document.querySelector("textarea").value="Teste de retomada"');await label('Guardar anotação');
  await until("document.querySelector('#toast').textContent==='Anotação guardada'");await press('Escape','Escape');
  assert.equal((await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.notas"))'))[0].msg,'Teste de retomada');
  await click('#testBack');await click('#settings');await label('Layout · Barra inferior');await capture('layout-lateral');assert.equal(await evaluate('document.body.classList.contains("compact")'),true);
  await click('#brand');await click('#new-title');await label('Começar do primeiro dia');
  assert.equal(await evaluate('document.querySelector("#shade").dataset.panel'),'intro');
  const fresh=await stored();assert.equal(fresh.day,1);assert.equal(fresh.scene,'farm');assert.equal(fresh.gold,100);
  assert.equal((await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.notas"))'))[0].msg,'Teste de retomada');
  assert.deepEqual(errors,[]);console.log('PASS · plantio, missão, venda, combate, reload, cópias, compra, final confirmado, 10 catálogos, anotações, 2 layouts, 4 ambientes × 2 resoluções e 6 sequências animadas.');
}
main().catch(e=>{console.error(e);if(errors.length)console.error(errors.join("\n"));process.exitCode=1;}).finally(async()=>{try{await c('Browser.close',{},undefined);}catch{}if(!process.env.PROTO_REABRIR_GUARDIAO||proc.exitCode!==null)return void proc.kill();const timer=setTimeout(()=>proc.kill(),8000);proc.once('exit',()=>clearTimeout(timer));});
