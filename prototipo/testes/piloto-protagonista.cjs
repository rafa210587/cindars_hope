/* Smoke por DevTools Pipe. Usa somente Node e um Chrome/Edge instalado. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(fs.existsSync);
if(!exe)throw Error('Defina CHROME_PATH para um navegador Chromium.');
const base=path.resolve(__dirname,'..'),out=path.join(base,'evidencia');
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cindar-piloto-'));


const proc=spawn(exe,['--headless','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--disable-sync','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
const waiting=new Map(),errors=[],pending=[];let counter=0,buf=Buffer.alloc(0),session,stderr='';
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-3000));
proc.on('exit',()=>{for(const f of waiting.values()){clearTimeout(f.timer);f.reject(Error('Navegador encerrou. '+stderr));}waiting.clear();});
proc.stdio[4].on('data',d=>{
  if(!d.includes(0)){pending.push(d);return}
  buf=Buffer.concat([buf,...pending,d]);pending.length=0;let end;
  while((end=buf.indexOf(0))>=0){const msg=JSON.parse(buf.subarray(0,end));buf=buf.subarray(end+1);
    if(msg.id){const cb=waiting.get(msg.id);if(cb){waiting.delete(msg.id);clearTimeout(cb.timer);if(msg.error)cb.reject(Error(msg.error.message));else cb.resolve(msg.result);}}
    if(msg.method==='Network.loadingFailed'&&msg.params.type==='Script')console.log(msg.params.errorText);
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text);
  }
});
function c(method,params={},sid=session){const id=++counter;return new Promise((resolve,reject)=>{
  const timeout=method==='Runtime.evaluate'&&(process.argv.includes('--companhia')||process.argv.includes('--limpeza'))?240000:90000;
  waiting.set(id,{resolve,reject,timer:setTimeout(()=>{waiting.delete(id);reject(Error('Timeout '+method+' '+stderr));},timeout)});
  proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0');
});}
async function evaluate(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
async function until(expr,maxChecks=160){for(let i=0;i<maxChecks;i++){if(await evaluate(expr))return;await sleep(75);}throw Error('Condição ausente · '+expr+' · '+await evaluate('document.body.innerText.slice(-400)')+' · '+errors.join('\n'));}
const viewport=(w,h)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
async function capture(name,format='webp'){await sleep(220);const shot=await c('Page.captureScreenshot',format==='png'?{format}:{format,quality:82});fs.writeFileSync(path.join(out,name+'.'+format),Buffer.from(shot.data,'base64'));}

let server;
async function battleUrl(){
  server=require('node:http').createServer((req,res)=>{
    let file;
    try{file=path.resolve(base,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));}catch{}
    if(!file||!file.startsWith(base+path.sep)||req.method!=='GET')return res.writeHead(403).end();
    const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
    // Avaliação de arte candidata. Só as folhas presentes na pasta indicada são trocadas.
    const sheet=process.env.TRIO_CANDIDATO&&path.dirname(file)===path.join(base,'arte','trio-cels')&&path.join(path.resolve(process.env.TRIO_CANDIDATO),path.basename(file));
    if(sheet&&fs.existsSync(sheet)){file=sheet;console.log('Folha candidata',path.basename(file));}
    fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data));
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  return 'http://127.0.0.1:'+server.address().port+'/index.html';
}
async function main(){
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Runtime.enable');await c('Page.enable');await viewport(1200,900);
  if(process.argv.includes('--galeria-trio')){
    await c('Page.navigate',{url:require('node:url').pathToFileURL(path.join(out,'trio-feras/index.html')).href});
    await until("document.querySelectorAll('#list button').length===3");
    for(let i=0;i<3;i++){
      await evaluate('list.children['+i+'].click()');
      await until("player.readyState>=1&&sheet.naturalWidth===2560");
      assert.equal(await evaluate('(()=>{celNext.click();const c0=cel;celNext.click();const stepped=cel===(c0+1)%16;celToggle.click();return stepped})()'),true);
      assert.equal(await evaluate('player.duration'),[56.25,70.5,55.75][i]);
      await evaluate("tools.querySelector('button').click();directions.children[6].click()");
      await until('player.currentTime>20&&!player.seeking&&player.readyState>=2');
      console.log(await evaluate("player.pause();[details.textContent,player.currentTime,player.playbackRate]"));
      await until("Array.from(document.querySelectorAll('#checks img')).every(im=>im.complete&&im.naturalWidth>0)");
      assert.equal(await evaluate("document.querySelectorAll('#checks img').length"),i===1?4:3);
      await evaluate("moves.lastElementChild.click()");
      await until("!player.seeking&&player.readyState>=2");
      assert.equal(await evaluate("player.pause();Math.abs(player.currentTime-(player.duration*7/8-.75))<.4"),true);
      await evaluate("moves.children["+(i===1?2:0)+"].click();repeat.click();player.playbackRate=1");
      await until("!player.seeking&&player.readyState>=2");
      const start=await evaluate("bearing*data[index][2]/32+sections[selected][1]/32");
      await evaluate("player.currentTime=(bearing*data[index][2]+sections[selected+1][1]-2)/32");
      await until("!player.seeking&&Math.abs(player.currentTime-"+start+")<.5");
      await evaluate("player.pause();repeat.click()");
    }
    assert.deepEqual(errors,[]);console.log('PASS · Trio · vídeos, pranchas e reações');return;
  }
  if(process.argv.includes('--galeria-bestia')){
    await c('Page.navigate',{url:new URL('evidencia/refino-13/bestiario.html',await battleUrl()).href});
    await until("document.querySelector('output')?.value.includes('/ 16')");
    let total=0;
    for(let offset=0;offset<178;offset+=10)total+=await evaluate(`(async()=>{
      playing=false;
      const batch=ids.slice(${offset},${offset+10});
      for(const id of batch){
        sel.value=id;await reset();
        if(!loaded)throw Error(id);
        for(const i of [0,4]){
          act.selectedIndex=i;k=8;paint();
          for(let d=0;d<8;d++){
            const a=d*Math.PI/4,x=1+Math.round(Math.cos(a)),y=1+Math.round(Math.sin(a));
            const data=ctx.getImageData(160*x,160*y,160,160).data;
            if(!data.some((v,j)=>j%4===3&&v>100))throw Error(id+' '+i+' '+d);
          }
        }
      }
      return batch.length;
    })()`);
    assert.equal(total,178);assert.deepEqual(errors,[]);console.log('Bestiário',total);
    if(process.env.PROTO_REVIEW13==='bestia178')await require('./review13.cjs')({base,out,c,evaluate,errors,assert,viewport,until,sleep});
    return;
  }
  if(process.argv.includes('--galeria-poderes')){
    await c('Page.navigate',{url:new URL('evidencia/auditoria-poderes/index.html#spells-spell_ice_nova',await battleUrl()).href});
    await until("document.querySelector('#frame')?.naturalWidth===1260");
    assert.equal(await evaluate("entry.value"),'spell_ice_nova');
    let total=0;
    for(const k of await evaluate('Object.keys(sets)')){
      const n=await evaluate(`(async()=>{
        group.value='${k}';group.onchange();
        for(let i=0;i<entry.length;i++){
          const im=q('frame');await im.decode();
          if(im.naturalWidth!==1260||im.naturalHeight!==(['spell_ice_nova','senya_rupture'].includes(entry.value)?840:356)||!im.src.endsWith('-'+entry.value+'.png'))throw Error(im.src);
          q('next').click();
        }
        return entry.length;
      })()`);
      console.log(k,n);total+=n;
    }
    assert.equal(total,491);assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--elenco')){
    await c('Page.navigate',{url:new URL('evidencia/elenco.html',await battleUrl()).href});
    await until('document.querySelector("#status")?.textContent.includes("Selecione um morador")');
    if(process.argv.includes('--oficios')){
      const pages=await evaluate(fs.readFileSync(path.join(__dirname,'revisar-oficios.js'),'utf8'));
      for(const [name,data] of Object.entries(pages))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
      assert.deepEqual(errors,[]);return;
    }
    const stats=await evaluate(fs.readFileSync(path.join(__dirname,'validar-elenco.js'),'utf8'));
    console.log(stats);assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--companhia')){
    const portable=process.argv.includes('--portatil');
    const url=portable?require('node:url').pathToFileURL(path.join(out,'companhia-elenco-portatil.html')).href:new URL('companheiros.html',await battleUrl()).href;
    if(process.argv.includes('--elenco-rig')){
      const page=process.argv.includes('--local')?require('node:url').pathToFileURL(path.join(base,'companheiros.html')).href:url;
      await c('Page.navigate',{url:page+'?articulados=1&npc=npc_sael'});
      await until('typeof Companhia!=="undefined"&&Companhia.ready&&globalThis.aplicarRigCompanheiro');
      console.log(await evaluate(fs.readFileSync(path.join(base,'testes/dupla/provar-trajes.js'),'utf8')));
      assert.deepEqual(errors,[]);return;
    }
    await c('Page.navigate',{url});await until('globalThis.document.readyState==="complete"&&typeof Companhia!=="undefined"&&Companhia.ready');
    if(process.argv.includes('--detalhes')){
      const data=await evaluate(`(()=>{
        Companhia.pause();
        const panel=document.createElement('canvas');panel.width=1120;panel.height=1320;
        const g=panel.getContext('2d'),stage=document.querySelector('canvas');
        const menu=id=>document.getElementById(id);
        menu('mode').value='walk';
        for(const [i,key] of ['npc_dagna','npc_brumdar'].entries()){
          const actor=Companhia.roster.find(a=>a.key===key);
          Companhia.select(actor);
          for(let j=0;j<6;j++){
            menu('dir').value=['downright','downright','downright','downleft','right','upright'][j];
            Companhia.render(actor.pace*[0,.25,.5,.25,.7,.26][j]);
            g.drawImage(stage,0,46,560,220,560*i,j*220,560,220);
          }
        }
        return panel.toDataURL();
      })()`);
      fs.writeFileSync(path.join(out,'passada-anoes.png'),Buffer.from(data.split(',')[1],'base64'));
      const film=await evaluate(`(()=>{
        const panel=document.createElement('canvas');panel.width=4*560;panel.height=5*440;
        const g=panel.getContext('2d'),stage=document.querySelector('canvas');
        document.getElementById('dir').value='downright';
        for(const [i,key] of ['npc_dagna','npc_brumdar'].entries()){
          const actor=Companhia.roster.find(a=>a.key===key);Companhia.select(actor);
          for(let n=0;n<20;n++){
            Companhia.render(actor.pace*(n+.1)/20);
            g.drawImage(stage,0,46,560,220,n%4*560,Math.floor(n/4)*440+i*220,560,220);
          }
        }
        return panel.toDataURL();
      })()`);
      fs.writeFileSync(path.join(out,'passada-fases.png'),Buffer.from(film.split(',')[1],'base64'));
      assert.deepEqual(errors,[]);return;
    }
    const result=await evaluate(fs.readFileSync(path.join(__dirname,'validar-companhia.js'),'utf8'));
    console.log(result);
    if(!process.argv.includes('--galeria'))assert.deepEqual(result.misses,{});
    if(process.argv.includes('--galeria')){
      for(const [mode,dir] of [['walk','downright'],['attack','left'],['attack','right'],['guard','upright'],['arcana/spell_fireball','down']]){
        const data=await evaluate(`(()=>{
          const panel=document.createElement('canvas');panel.width=1680;panel.height=3100;
          const ctx=panel.getContext('2d'),stage=document.querySelector('canvas');
          const menu=id=>document.getElementById(id);
          menu('mode').value='${mode}';menu('dir').value='${dir}';
          Companhia.roster.forEach((a,i)=>{
            Companhia.select(a);Companhia.render('${mode}'==='attack'?Piloto.duration(Piloto.profile(a.gear.id).family==='bow'?'shot':a.name==='Alaric'?'light':'heavy',a.gear.id)*('${dir}'==='right'?.72:.52):.26);
            ctx.drawImage(stage,560*(i%3),310*Math.floor(i/3));
          });
          return panel.toDataURL();
        })()`);
        fs.writeFileSync(path.join(out,'companhia-elenco-'+dir+'.png'),Buffer.from(data.split(',')[1],'base64'));
      }
      assert.deepEqual(result.misses,{});assert.deepEqual(errors,[]);return;
    }
    if(portable||process.argv.includes('--somente-validar')){assert.deepEqual(errors,[]);return;}
    const sample=process.argv.includes('--amostra');
    for(let i=0;i<5;i++){
      const data=await evaluate('Companhia.record('+i+','+sample+')');
      fs.writeFileSync(path.join(out,'companhia-'+(sample?'teste-':'')+i+'.png'),Buffer.from(data.split(',')[1],'base64'));
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--jogo')){
    await c('Network.enable');
    const elder=process.argv.includes('--anciao'),long=process.argv.includes('--corredores')||elder,skirmish=process.argv.includes('--cerco'),hitboxes=process.argv.includes('--hitboxes')||skirmish||long;
    await c('Page.navigate',{url:process.argv.includes('--batalhas')||hitboxes?(await battleUrl())+(!process.argv.includes('--atlas27')&&!process.argv.includes('--revisao30')&&(process.argv.includes('--duelo-fio')||process.argv.includes('--elenco-rig'))?'?articulados=1':''):process.argv.includes('--local')?require('node:url').pathToFileURL(path.join(base,'index.html')).href:'http://127.0.0.1:8785/index.html'});
    await until("document.querySelector('#start')?.onclick!=null",process.argv.includes('--revisao30')?1600:160);
    if(process.argv.includes('--trio-feras')){
      await until('globalThis.rigsProntos&&globalThis.BestiarioB');
      await require('./trio-feras.cjs')(evaluate);
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--comparar-criaturas')){
      await until("globalThis.rigsProntos&&globalThis.BestiarioB");
      await require('./comparar-criaturas.cjs')(evaluate);
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--visor-poderes')){
      await until("globalThis.VisorPoderes&&globalThis.rigsProntos");
      await require('./auditar-visor.cjs')(evaluate);
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--ritmo')){
      const menu=async()=>{
        await evaluate(`document.querySelector('#title [data-panel="system"]').click()`);
        await until('!!document.querySelector("#settings-clock")');
        return evaluate('document.querySelector("#settings-clock").value');
      };
      assert.equal(await menu(),'normal');
      await evaluate(`(()=>{const el=document.querySelector('#settings-clock');el.value='relaxed';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await c('Page.reload');await until("document.querySelector('#start')?.onclick!=null");
      assert.equal(await menu(),'relaxed');
      assert.ok(await evaluate(`document.querySelector('#settings-language').value==='pt-BR'`));
      await evaluate(`(()=>{const el=document.querySelector('#settings-clock');el.value='normal';el.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#close').click();
        const s=Estado.novo();s.intro=-1;s.tutorial=false;s.clockProgress=.5;Estado.salvar(s);
        document.querySelector('#start').click();})()`);
      await sleep(650);
      await c('Input.dispatchKeyEvent',{type:'keyDown',key:'m',code:'KeyM'});
      await c('Input.dispatchKeyEvent',{type:'keyUp',key:'m',code:'KeyM'});
      await evaluate(`[...document.querySelectorAll('#panelBody button')].find(b=>b.innerText.split('\\n')[0]==='Pesca').click()`);
      const cast=`[...document.querySelectorAll('#panelBody button')].find(b=>b.innerText.startsWith('Lançar a linha'))`;
      await until('!!'+cast,400);
      await sleep(150);
      const read=()=>evaluate('document.querySelector("#time").innerText');
      const time=await read();
      await sleep(1100);assert.equal(await read(),time);
      for(let i=0;i<5&&await read()===time;i++){
        await evaluate(cast+'.click()');await sleep(2600);
        await evaluate(`[...document.querySelectorAll('#panelBody button')].find(b=>b.innerText.startsWith('Recolher a linha')).click()`);
      }
      assert.notEqual(await read(),time);assert.deepEqual(errors,[]);
      console.log('PASS · ritmo, persistência e relógio de pesca',time,await read());return;
    }
    if(process.argv.includes('--dia-real')){
      await require('./dia-real.cjs')({base,c,evaluate,sleep,errors});return;
    }
    if(process.argv.includes('--jornada-sono')){
      const source=fs.readFileSync(path.join(base,'mundo.js'),'utf8')
        .replace('interact,effect,focus,walkTo,steer,walkDuringTalk,stop','update,interact,effect,focus,walkTo,steer,walkDuringTalk,stop');
      await evaluate(source);
      const play=fs.readFileSync(path.join(__dirname,'jornada-sono.js'),'utf8');
      const report=[];
      for(const [waits,limit] of [[[0,10,13,15,0],35],[[0,9,11,13,16,0],55],...[0,14,16,18].map(h=>[[h],35])]){
        const r=await evaluate(play+'('+JSON.stringify(waits)+','+limit+',713)');
        report.push(r);
        for(const [i,row] of r.log.entries()){
          if(row.label!=='acordar')continue;
          const bed=r.log[i-1],minutes=(row.day-bed.day)*1440+row.time-bed.time;
          assert.ok([480,540,600].includes(minutes),JSON.stringify({bed,row}));
          assert.equal(row.awake,0);assert.equal(row.reduction,0);
        }
        console.log(waits,r.log.filter(x=>['bed','KO','acordar'].includes(x.label))
          .map(x=>[x.label,x.time,x.awake,x.hp,x.limit,x.kills,x.extracted].join(' ')));
      }
      const dir=path.join(base,'..','Library','sono');fs.mkdirSync(dir,{recursive:true});
      assert.equal(new Set(report.map(r=>r.initial.adv.world)).size,1);
      fs.writeFileSync(path.join(dir,'jornada.json'),JSON.stringify(report,null,2));
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--mapa-pad')){
      const frames=()=>evaluate('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))');
      const press=async(i,on)=>{await evaluate('pad.buttons['+i+'].pressed='+on);await frames()};
      const click=async selector=>{await evaluate('document.querySelector('+JSON.stringify(selector)+').click()');await frames()};
      const read=()=>evaluate('Estado.lerExtra("controles-v1",{}).bind');
      const open=()=>click('#title [data-panel="controls"]');
      const shot=async name=>{
        const dir=path.join(base,'..','Library','hitboxes');fs.mkdirSync(dir,{recursive:true});
        const {data}=await c('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(data,'base64'));
      };
      await evaluate(`window.pad={index:0,connected:true,id:'Xbox 360',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
        Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});true`);
      await open();await shot('mapa-pad');
      await press(0,true);await frames();
      assert.ok(await evaluate('!!document.querySelector(".listening")'));
      await press(0,false);
      const first=await evaluate('document.querySelector(".chosen").dataset.action');
      await press(1,true);await press(1,false);
      assert.equal((await read())[1],first);
      assert.equal(await evaluate('document.querySelector("#shade").hidden'),false);
      await click('.pad-restore');
      await click('[data-action="b"]');await press(2,true);await press(2,false);
      assert.deepEqual((await read()).slice(0,4),['a','x','b','y']);
      await click('[data-action="y"]');
      await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
      assert.ok(await evaluate('!document.querySelector(".listening")&&!document.querySelector("#shade").hidden'));
      await click('[data-action="y"]');await evaluate('pad.connected=false');await frames();
      assert.ok(await evaluate('!document.querySelector(".listening")'));
      await c('Page.reload');await until("document.querySelector('#start')?.onclick!=null");await open();
      assert.equal(await evaluate('document.querySelector(\'[data-action="b"] kbd\').textContent'),'X');
      await click('[data-action="b"]');await click('.pin[data-pin="1"]');
      assert.deepEqual((await read()).slice(0,4),['a','b','x','y']);
      await viewport(390,844);await frames();await shot('mapa-pad-mobile');
      assert.ok(await evaluate('document.querySelector("#panelBody").scrollWidth<=document.querySelector("#panelBody").clientWidth+1'));
      assert.deepEqual(errors,[]);console.log('PASS · captura, troca, cancelamento, desconexão, persistência e toque');return;
    }
    if(process.argv.includes('--sono')){
      const dir=path.join(base,'..','Library','hitboxes');fs.mkdirSync(dir,{recursive:true});
      for(const hours of [6,14,18]){
        await evaluate(`(()=>{
          const s=Estado.novo();s.intro=-1;s.tutorial=false;Estado.tempo(s,${hours});
          if(!Estado.salvar(s))throw Error('save');
          document.querySelector('#start').click();
        })()`);
        await sleep(800);
        const meter=await evaluate('document.querySelector("#meter-rest").innerText');
        assert.ok(meter.includes(hours===6?'8h00':hours===14?'Dormir':'80%'),meter);
        if(hours===14)assert.doesNotMatch(meter,/recup/i);
        const shot=await c('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(dir,'sono-'+hours+'.png'),Buffer.from(shot.data,'base64'));
        if(hours!==18){await c('Page.reload');await until("document.querySelector('#start')?.onclick!=null");}
      }
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--nevoa')){
      const warning=await evaluate(`(()=>{
        const s=Estado.novo();s.intro=-1;s.tutorial=false;s.scene='cave';s.level=75;
        s.adv.world=713;s.adv.floor=99;Aventura.view(s);
        const msg=Aventura.act(s,'av:down'),warning=Aventura.healingBlock(s);
        if(!warning||!msg.includes(warning)||!Estado.salvar(s))throw Error(msg);
        document.querySelector('#start').click();return warning;
      })()`);
      await sleep(900);
      assert.equal(await evaluate("document.querySelector('#toast:not([hidden])')?.textContent"),warning);
      const dir=path.join(base,'..','Library','hitboxes');
      fs.mkdirSync(dir,{recursive:true});
      const shot=await c('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(dir,'nevoa-100.png'),Buffer.from(shot.data,'base64'));
      assert.deepEqual(errors,[]);console.log(warning);return;
    }
    if(process.argv.includes('--batalhas')){
      await evaluate(fs.readFileSync(path.join(base,'testes/batalhas-v15.js'),'utf8'));
      const active=process.argv.includes('--v16');for(const depth of active?[20,30,45,50]:[20,30,45,50,60,100]){
        await evaluate('batalhasV15.prepare('+depth+')');
        for(let n=0;n<3;n++){await sleep(320);await evaluate('batalhasV15.paint()');}
        const {log,png}=await evaluate('batalhasV15.record('+active+')');
        console.log(log);
        const file=path.join(out,(active?'batalha-v16-':'batalha-v15-')+depth);
        fs.writeFileSync(file+'.json',JSON.stringify(log,null,2));
        fs.writeFileSync(file+'.png',Buffer.from(png.split(',')[1],'base64'));
      }
      assert.deepEqual(errors,[]);return;
    }
    if(hitboxes){
      const dir=path.join(base,'..','Library','hitboxes');
      fs.mkdirSync(dir,{recursive:true});
      if(long){
        await evaluate(fs.readFileSync(path.join(base,'testes/corredores-combate.js'),'utf8'));
        if(process.argv.includes('--vigor')){
          const tactical=process.argv.includes('--tatico'),fast=process.argv.includes('--rapido');
          if(fast){
            // Preserva o movimento, os impactos e a IA a cada 40 ms. Amostra somente a pintura.
            await evaluate(fs.readFileSync(path.join(base,'mundo.js'),'utf8')
              .replace('camera=cameraFor(s,dt,now);','if(s.scene==="cave"&&Math.round(s.adv.clock*25)%125!==0)return;camera=cameraFor(s,dt,now);'));
          }
          if(process.argv.includes('--humano')){
            await evaluate('globalThis.reacaoHumana='+require('./reacao-combate.cjs').toString()+';true');
            const folder=path.join(dir,process.argv.includes('--revisao')?'revisao-100':'',fast?'humano-amostra':'humano-completo');
            fs.mkdirSync(folder,{recursive:true});
            const [first,count]=process.argv.find(v=>v.startsWith('--serie='))?.slice(8).split(',').map(Number)||[101,10];
            const route=process.argv.includes('--duelo')?'duelo':process.argv.includes('--direto')?'isolado':process.argv.includes('--recuar')?'recuar':'puxar',rush=process.argv.includes('--avancar');
            const guard=process.argv.includes('--guarda'),slow=process.argv.includes('--lento');
            for(let reaction=first;reaction<first+count;reaction++){
              const plan={reserve:0,breath:100,margin:0,reaction,slow,guard,rush,exit:process.argv.includes('--escada')};
              const tag=(plan.exit?'escada-':'')+(route==='duelo'?'chefe-':route==='isolado'?'direto-':route==='recuar'?'recuar-':'')+(rush?'avancar-':'')+(guard?'guarda':'rolar')+(slow?'-lento':'')+'-'+reaction;
              await evaluate('window.duelo=corredor(100,false,"'+route+'",'+JSON.stringify(plan)+');true');
              await sleep(280);
              const {png,result:r}=await evaluate('duelo.run()');
              fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(r,null,2));
              fs.writeFileSync(path.join(folder,tag+'.png'),Buffer.from(png.split(',')[1],'base64'));
              console.log(tag,r.seconds,r.reaction.seen,r.rolls,r.perfect,r.blocks,r.endHp,r.endPhase,r.bossHp,r.kills,r.win);
              assert.equal(r.healing,0);assert.equal(r.refills,0);assert.equal(r.overlap,0);
              assert.ok(r.reaction.seen>0&&r.level===75);
            }
            assert.deepEqual(errors,[]);return;
          }
          const folder=path.join(dir,fast?'vigor-amostra':tactical?'vigor-tatico':process.argv.includes('--antes')?'vigor-antes':'vigor-depois');
          fs.mkdirSync(folder,{recursive:true});
          const plans=tactical?[{reserve:32,breath:95,margin:6},{reserve:50,breath:120,margin:0},{reserve:0,breath:100,margin:0}]:[null];
          for(const [i,plan] of plans.entries())if(!process.argv.includes('--contra')||i===2)for(const profile of process.argv.includes('--fuga')?['escapar']:process.argv.includes('--so-chefe')?['puxar']:tactical?['pesado','duelo','puxar']:['pesado','duelo','puxar','limpeza','recuar']){
            const tag=profile+(tactical?'-'+i:'');
            await evaluate('window.duelo=corredor(100,false,"'+profile+'",'+JSON.stringify(plan)+');true');
            await sleep(450);
            const {png,result:r}=await evaluate('duelo.run()');
            fs.writeFileSync(path.join(folder,tag+'.png'),Buffer.from(png.split(',')[1],'base64'));
            fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(r,null,2));
            console.log(tag,r.seconds,r.mobs,r.rolls,r.failed,r.stuck,r.hits,r.endHp,r.endPhase,r.bossHp,r.kills,r.win,r.exit);
            assert.equal(r.healing,0);assert.equal(r.refills,0);assert.equal(r.overlap,0);
            if(profile==='escapar'){assert.ok(r.exit&&r.endHp>0);assert.equal(r.failed,0);}
            if(profile==='puxar'&&i===2){assert.ok(r.win?.gate);assert.equal(r.floor,101);}
          }
          assert.deepEqual(errors,[]);return;
        }
        if(elder){
          const strategy=['estender','recuar','lich','curva','puxar','isolado'].find(id=>process.argv.includes('--'+id))||'limpeza';
          const profiles=process.argv.includes('--limpeza')?[strategy]:process.argv.includes('--reconstituir')?['historico']:['medio','pesado','duelo','natural','flanco'];
          for(const profile of profiles){
            await evaluate('window.duelo=corredor(100,'+(profile==='historico')+',"'+profile+'");true');
            await sleep(450);
            const {png,result}=await evaluate('duelo.run()');
            const dest=path.join(dir,'anciao-'+profile);
            fs.writeFileSync(dest+'.png',Buffer.from(png.split(',')[1],'base64'));
            fs.writeFileSync(dest+'.json',JSON.stringify(result,null,2));
            console.log(profile,JSON.stringify({...result,stops:result.stops.length}));
            if(profile!=='historico'){assert.equal(result.refills,0);assert.equal(result.healing,0);}
            assert.equal(result.overlap,0);
          }
          assert.deepEqual(errors,[]);return;
        }
        const runs=[];
        for(const endurance of [false,true])for(const n of [60,80,95,100]){
          await evaluate('window.duelo=corredor('+n+','+endurance+');true');
          await sleep(450);
          const {png,result}=await evaluate('duelo.run()');
          console.log(JSON.stringify(result));runs.push(result);
          fs.writeFileSync(path.join(dir,(endurance?'pressao-':'andar-')+n+'.png'),Buffer.from(png.split(',')[1],'base64'));
          fs.writeFileSync(path.join(dir,'corredores.json'),JSON.stringify(runs,null,2));
          assert.equal(result.overlap,0);
          assert.ok(result.hits>0&&result.rolls>0);
          if(endurance){
            assert.equal(result.seconds,60);
            assert.ok(result.dash<23&&result.turns>0);
          }
        }
        assert.deepEqual(errors,[]);return;
      }
      await evaluate(fs.readFileSync(path.join(base,'testes/combate-alcance.js'),'utf8'));
      for(let i=0;i<4;i++){await sleep(400);await evaluate('bancoAlcance.draw()');}
      if(process.argv.includes('--ia-elenco')||process.argv.includes('--combate-elenco')||process.argv.includes('--tecnicas-elenco')){
        assert.equal(await evaluate('globalThis.rigsProntos'),true);
        await evaluate(fs.readFileSync(path.join(base,'testes/dupla/duelo.js'),'utf8')+';window.duelo=bancoAlcance.duel();true');
        const keys=await evaluate('[...Grimorio.kits.keys()]');
        const atlas27=process.argv.includes('--atlas27');
        const only=process.argv.find(x=>x.startsWith('--npc='))?.split('=')[1].split(',');
        if(atlas27)await evaluate('globalThis.validarAtlas27=true');
        if(only)assert(only.every(k=>keys.includes(k)));
        if(process.argv.includes('--grade-campo')){
          await require('./dupla/montar-elenco-visual.cjs')(evaluate,only||keys,!only);
          assert.deepEqual(errors,[]);return;
        }
        if(process.argv.includes('--ia-elenco')&&process.argv.includes('--ciclos')){
          await evaluate(fs.readFileSync(path.join(__dirname,'dupla/ciclo.js'),'utf8')+';true');
          await require('./dupla/ciclos.cjs')(evaluate,only||keys);
          assert.deepEqual(errors,[]);return;
        }
        if(process.argv.includes('--ia-elenco')&&process.argv.includes('--amostrar-efeitos')){
          await require('./dupla/amostrar-efeitos.cjs')(evaluate,only||keys);
          assert.deepEqual(errors,[]);return;
        }
        if(process.argv.includes('--ia-elenco')&&process.argv.includes('--isolar-pegada')){
          for(const [key,mode] of [['npc_brumdar','heavy'],['npc_gurd','skill']]){
            await evaluate('duelo(0,false,true,"'+key+'",true,"ai-'+mode+'").then(()=>true)');
            const photo=await evaluate('globalThis.pegadaIsolada=null;duelo(2,true,true,"'+key+'",true,"ai-'+mode+'").then(()=>pegadaIsolada)');
            assert(photo);
            fs.writeFileSync(path.resolve('Library/IA30',key,'pegada.png'),Buffer.from(photo.split(',')[1],'base64'));
          }
          assert.deepEqual(errors,[]);return;
        }
        if(process.argv.includes('--ia-elenco')){
          for(const key of only||keys){
            if(atlas27&&['npc_gurd','npc_brumdar','npc_sael'].includes(key))continue;
            const folder=path.resolve(process.argv.includes('--revisao30')?'Library/Revisao30':atlas27?'Library/Ataques27':'Library/IA30',key);
            // A câmera ainda interpola a posição ao iniciar ou trocar de aliado.
            if(process.argv.includes('--somente-tecnica'))await evaluate('duelo(7,false,true,"'+key+'",true,"ai-heavy").then(()=>true)');
            fs.mkdirSync(folder,{recursive:true});
            for(const mode of atlas27?['light','heavy']:process.argv.includes('--somente-tecnica')?['skill']:['light','heavy','skill']){
              const logs=[];
              for(let i=0;i<8;i++){
                const {photo,log:l}=await evaluate('duelo('+i+',true,true,"'+key+'",true,"ai-'+mode+'")');
                const r=l.frames.find(f=>f.ms===(mode==='skill'?l.at:l.damageMs));
                const melee=/^weapon_(hammer|sword)_/.test(l.id);
                const ok=r&&r.foe&&r.rig===key&&r.dir===l.dir&&l.intent===mode&&
                  (mode==='skill'?l.chosen===l.technique&&l.steps>0:
                   !l.chosen&&r.action===l.action&&r.id===l.id&&l.damageMs>=l.delay*1000-.001&&l.damageMs<l.delay*1000+10.001);
                if(!ok)throw Error(JSON.stringify({key,i,mode,r,intent:l.intent,chosen:l.chosen,steps:l.steps,action:l.action,damage:l.damageMs,delay:l.delay}));
                if(mode!=='skill'&&melee&&!r.contact)console.warn('contato',key,mode,i);
                logs.push(l);
                fs.writeFileSync(path.join(folder,mode+i+'.png'),Buffer.from(photo,'base64'));
              }
              fs.writeFileSync(path.join(folder,mode+'.json'),JSON.stringify(logs));
              console.log(key,mode,logs[0].chosen||logs[0].action);
            }
          }
          assert.deepEqual(errors,[]);return;
        }
        if(process.argv.includes('--tecnicas-elenco')){
          const skills={alaric:'C10',brumdar:'P1',corvus:'M03',dagna:'O03',eiran:'S20',gruta:'M06',gurd:'C01',hess:'C10',hund:'C15',liora:'E1',maelor:'M11',mara:'D13',mella:'M01',mirela:'M06',nimble:'O03',orlan:'O03',ozzra:'M03',pip:'D13',renko:'D13',sael:'D13',savra:'C10',sylveth:'D13',thalindra:'M03',tibbet:'M01',tovin:'O03',vaalara_wanderer_01:'J1',nymiriano:'M03',velorin:'D13',yael:'D06',zrix:'D13'};
          for(const key of only||keys){
            const folder=path.resolve('Library/Tecnicas30',key);
            fs.mkdirSync(folder,{recursive:true});
            for(const mode of process.argv.includes('--so-pesado')?['heavy']:['heavy',skills[key.slice(4)]]){
              const logs=[];
              for(let i=0;i<8;i++){
                const {photo,log:l}=await evaluate('duelo('+i+',true,true,"'+key+'",true,"'+mode+'")');
                const r=l.frames.find(f=>f.ms===(mode==='heavy'?l.damageMs:l.at));
                if(!r||!r.foe||r.rig!==key||r.dir!==l.dir||r.action!==l.action||r.id!==l.id||
                  (mode==='heavy'?!(r.contact&&r.frame===29&&l.damageMs>=l.delay*1000-.001&&l.damageMs<l.delay*1000+10.001):!(l.chosen===mode&&l.steps>0)))
                  throw Error(JSON.stringify({key,i,mode,r,at:l.at,steps:l.steps,chosen:l.chosen,damage:l.damageMs,delay:l.delay}));
                logs.push(l);
                fs.writeFileSync(path.join(folder,(mode==='heavy'?'h':'t')+i+'.png'),Buffer.from(photo,'base64'));
              }
              fs.writeFileSync(path.join(folder,(mode==='heavy'?'h':'t')+'.json'),JSON.stringify(logs));
              console.log(key,mode,logs.filter(l=>l.frames.some(f=>f.contact)).length);
            }
          }
          assert.deepEqual(errors,[]);return;
        }

        for(const key of only||keys){
          const folder=path.resolve('Library/Revisao30',key),data=[];
          fs.mkdirSync(folder,{recursive:true});
          for(let i=0;i<8;i++){
            const {photo,log}=await evaluate('duelo('+i+',true,true,'+JSON.stringify(key)+',true)');
            const r=log.frames.find(f=>f.ms===log.damageMs);
            assert(r&&r.hp<log.hp&&r.foe&&r.rig===key&&r.dir===log.dir&&r.id===log.id&&r.action===log.action,JSON.stringify({key,i,r}));
            if(/^weapon_(hammer|sword)_/.test(log.id))assert(r.contact&&r.frame===13,JSON.stringify({key,i,r}));
            assert(log.damageMs>=log.delay*1000-.001&&log.damageMs<log.delay*1000+10.001);
            assert(log.frames.every(f=>f.hp===(f.ms<log.damageMs?log.hp:r.hp)));
            const drawn=new Set(log.frames.flatMap(f=>f.atlas||[]));
            if(key==='npc_gurd')assert(['membros.png','gurd.png','rostos.png'].every(x=>drawn.has(x)));
            if(['npc_brumdar','npc_sael'].includes(key))assert(drawn.has('sael-brumdar.png'));
            data.push(log);
            fs.writeFileSync(path.join(folder,i+'.png'),Buffer.from(photo,'base64'));
          }
          fs.writeFileSync(path.join(folder,'log.json'),JSON.stringify(data));
          console.log(key,data.length);
        }
        assert.deepEqual(errors,[]);return;
      }
      if(process.argv.includes('--elenco-rig')){
        assert.equal(await evaluate('globalThis.rigsProntos'),true);
        await evaluate(fs.readFileSync(path.join(base,'testes/dupla/elenco.js'),'utf8')+';window.elencoRig=bancoAlcance.wardrobe();true');
        const work=path.resolve('Library/ElencoRig'),keys=await evaluate('elencoRig.keys');
        const only=process.argv.find(x=>x.startsWith('--npc='))?.split('=')[1].split(',');
        if(only)assert(only.every(k=>keys.includes(k)));
        for(const key of only||keys){
          if(process.argv.includes('--atlas27')&&['npc_sael','npc_brumdar','npc_gurd'].includes(key))continue;
          const dest=path.join(work,key);
          fs.mkdirSync(dest,{recursive:true});
          const log=await evaluate('elencoRig.prepare("'+key+'")');
          if(!process.argv.includes('--medir')){
            for(let j=0;j<log.frames;j+=8){
              const image=await evaluate('elencoRig.record('+j+')');
              fs.writeFileSync(path.join(dest,'tira-'+(j/8)+'.png'),Buffer.from(image,'base64'));
            }
          }
          if(!process.argv.includes('--medir'))fs.writeFileSync(path.join(dest,'dados.json'),JSON.stringify(await evaluate('elencoRig.audit()')));
          console.log(key,log.cases,log.frames);
        }
        assert.deepEqual(errors,[]);return;
      }
      if(process.argv.includes('--duelo-fio')){
        assert.equal(await evaluate('globalThis.rigsProntos'),true,'Rig da galeria não carregado');
        await evaluate(fs.readFileSync(path.join(base,'testes/dupla/duelo.js'),'utf8')+';window.duelo=bancoAlcance.duel();true');
        const video=process.argv.includes('--filmar'),data=[],free=process.argv.includes('--livre');
        const ally=process.argv.includes('--gurd')?'npc_gurd':process.argv.includes('--brumdar')?'npc_brumdar':'';
        if(ally)await evaluate("(async()=>{const img=new Image();img.src='arte/habitantes/"+ally+".png';await img.decode();return true})()");
        const folder=ally?path.join(dir,ally+(free?'-livre':'')):free?path.join(dir,'livre'):dir;fs.mkdirSync(folder,{recursive:true});
        for(let i=0;i<32;i++){
          const {log,photo}=await evaluate('duelo('+i+','+video+','+free+','+JSON.stringify(ally)+')');
          data.push(log);
          if(photo)fs.writeFileSync(path.join(folder,'duelo-'+i+'.png'),Buffer.from(photo,'base64'));
          if(i===0)console.log(JSON.stringify(log).slice(0,850));
        }
        fs.writeFileSync(path.join(folder,'duelo.json'),JSON.stringify(data));
        console.log(data.length,errors.slice(-2));assert.deepEqual(errors,[]);return;
      }
      if(skirmish){
        for(const pack of [false,true]){
          const {png,result}=await evaluate('bancoAlcance.skirmish('+pack+')');
          fs.writeFileSync(path.join(dir,pack?'cerco.png':'gigante.png'),Buffer.from(png.split(',')[1],'base64'));
          console.log(result);
          assert.equal(result.overlaps,0);
          assert.ok(result.hero>80&&result.mobs>10&&result.enemy<260);
          assert.ok(result.hp>0&&result.touches>0);
          assert.equal(result.damage,result.touches*(pack?3:6));
          if(pack)assert.ok(result.escape>45&&result.attacks>0&&result.touches<=4);
          else assert.equal(result.touches,1);
        }
        const angles=await evaluate('bancoAlcance.contactSheet("sword_steel",false,true)');
        fs.writeFileSync(path.join(dir,'angulos.png'),Buffer.from(angles.png.split(',')[1],'base64'));
        assert.equal(angles.log.length,32);
        assert.deepEqual(angles.log.filter(x=>x.miss?x.damage!==0:!x.damage),[]);
        assert.deepEqual(errors,[]);return;
      }
      for(const id of ['sword_steel','sword_blackstone','dagger_steel','axe_steel','hammer_steel','spear_steel','mace_steel','flail_steel','bow_steel','crossbow_steel','wand_fire','staff_meteoric']){
        const {png,log}=await evaluate('bancoAlcance.contactSheet("'+id+'")');
        fs.writeFileSync(path.join(dir,id+'.png'),Buffer.from(png.split(',')[1],'base64'));
        console.log(id,log.filter(x=>x.damage>0).length,'/',log.length);
        assert.equal(log.length,48);
        assert.deepEqual(log.filter(x=>!x.damage),[]);
      }
      const boundary=await evaluate('bancoAlcance.contactSheet("sword_steel",true)');
      fs.writeFileSync(path.join(dir,'limite.png'),Buffer.from(boundary.png.split(',')[1],'base64'));
      assert.equal(boundary.log.length,24);
      assert.deepEqual(boundary.log.filter(x=>x.miss?x.damage!==0:!x.damage),[]);
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--duelos')){
      await evaluate(fs.readFileSync(path.join(base,'testes/combate-alcance.js'),'utf8'));
      for(let i=0;i<4;i++){await sleep(400);await evaluate('bancoAlcance.draw()');}
      if(process.argv.includes('--ativo')){
        const {log,png}=await evaluate('bancoAlcance.live()');
        console.log(log);
        fs.writeFileSync(path.join(out,'duelo-4.png'),Buffer.from(png.split(',')[1],'base64'));
        assert.deepEqual(errors,[]);return;
      }
      const preview=process.argv.includes('--amostra');
      for(let i=0;i<(preview?1:4);i++){
        const {log,png}=await evaluate('bancoAlcance.record('+i+','+preview+')');
        fs.writeFileSync(path.join(out,'duelo-'+i+'.json'),JSON.stringify(log,null,2));
        console.log(log.map(x=>[x.id,x.mode,x.delay,x.gap,x.nearest]));
        fs.writeFileSync(path.join(out,'duelo-'+i+'.png'),Buffer.from(png.split(',')[1],'base64'));
      }
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--caverna')){
      await evaluate(`(()=>{
        const s=Estado.novo();s.intro=-1;s.scene='cave';Aventura.preview(s,'spells','spell_fireball');
        s.adv.worn={armor:'item_armor_heavy_steel',cape:'cape_5'};s.adv.grace=90;
        if(!Estado.salvar(s,'campanha'))throw Error('Save da amostra');
        const draw=HeroiEquipado.draw,old=PersonagemAnimado.draw;
        window.readings=[];window.fallbacks=0;
        PersonagemAnimado.draw=(...args)=>{if(args[1])fallbacks++;return old(...args)};
        HeroiEquipado.draw=(...args)=>{
          const shown=draw(...args),a=args[5],input=args[6];
          window.actor=a;
          if(shown&&input.pose?.action==='arcana')readings.push([input.pose.t,a.worn?.armor,a.worn?.cape]);
          return shown;
        };
        document.querySelector('#start').click();
      })()`);
      await until('window.actor?.clock>0');
      await sleep(700);
      for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'f',code:'KeyF'});
      await sleep(1000);
      const report=await evaluate('[readings.length,readings[0],readings.at(-1),fallbacks,actor.spell,document.body.innerText.slice(-250)]');
      console.log(report);assert.ok(report[0]>1);assert.equal(report[3],0);
      assert.equal(report[2][1],'item_armor_heavy_steel');assert.equal(report[2][2],'cape_5');
      for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'x',code:'KeyX'});
      await sleep(750);
      await until('GestosEquipados.remaining(actor)>0',15);
      console.log('PASS · golpe e arma em mãos');assert.deepEqual(errors,[]);return;
    }
    await evaluate(`(()=>{
      const draw=HeroiEquipado.draw;
      window.actors=0;
      HeroiEquipado.draw=(...args)=>{
        const shown=draw(...args);if(shown){window.actors++;window.hero=args[5];window.texture=args[1];}
        return shown;
      };
      document.querySelector('#start').click();
    })()`);
    await until('window.actors>2');
    if(process.argv.includes('--oclusao')){
      const data=fs.readFileSync(path.join(base,'arte/personagem.png')).toString('base64');
      await evaluate(`(async()=>{window.atlasTeste=new Image();atlasTeste.src='data:image/png;base64,${data}';await atlasTeste.decode()})()`);
      if(process.argv.includes('--todas')){
        await evaluate(fs.readFileSync(path.join(out,'armas-v10.js'),'utf8'));
        if(process.argv.includes('--comparar')){
          const preview=fs.readFileSync(path.join(base,'testes/armas-comparar.js'),'utf8');
          const revised=process.argv.includes('--hastes');
          if(revised)await evaluate(fs.readFileSync(path.join(out,'armas-v11.js'),'utf8'));
          for(const tag of revised?['lanca','grande','machado']:['arco','besta','pesadas','longas','curtas']){
            const png=await evaluate('('+preview+')("'+tag+'")');
            fs.writeFileSync(path.join(out,'armas-'+tag+(revised?'-v12.png':'-v11.png')),Buffer.from(png.split(',')[1],'base64'));
          }
          assert.deepEqual(errors,[]);return;
        }
        const old=process.argv.includes('--antes');
        const test=fs.readFileSync(path.join(base,'testes/oclusao-arsenal.js'),'utf8');
        const results={};let frames=0,covered=0;
        for(const dir of await evaluate('Piloto.dirs')){
          const data=await evaluate('('+test+')('+(old?'ArmasV10.Oficina':'Oficina')+',"'+dir+'")');
          results[dir]=data;frames+=data.total;covered+=data.covered;
          console.log(dir,data.covered,data.hits);
        }
        fs.writeFileSync(path.join(out,old?'armas-antes.json':'armas-agora.json'),JSON.stringify(results,null,2));
        console.log({frames,covered});assert.deepEqual(errors,[]);
        if(!old)assert.equal(covered,0);return;
      }
      const test=fs.readFileSync(path.join(base,'testes/oclusao.js'),'utf8');
      const {png,...result}=await evaluate('('+test+')()');
      console.log(result);
      const version=process.argv.includes('--antes')?'v9':'v10';
      fs.writeFileSync(path.join(out,'oclusao-'+version+'.png'),Buffer.from(png.split(',')[1],'base64'));
      assert.deepEqual(errors,[]);
      if(version==='v10')assert.equal(result.overlap,0);return;
    }
    if(process.argv.includes('--perfil')){
      await evaluate(fs.readFileSync(path.join(out,'perfil-v8.js'),'utf8'));
      const test=fs.readFileSync(path.join(base,'testes/perfil.js'),'utf8');
      for(const tag of ['perfil','norte','diagonal','pesado','sul']){
        const url=await evaluate('('+test+')("'+tag+'")');
        fs.writeFileSync(path.join(out,tag+'-v9.png'),Buffer.from(url.split(',')[1],'base64'));
      }
      assert.deepEqual(errors,[]);return;
    }
    if(process.argv.includes('--gestos')){
      await sleep(900);
      for(const file of ['evidencia/gestos-antes.js','testes/gestos-equipados.js'])await evaluate(fs.readFileSync(path.join(base,file),'utf8'));
      const info=await evaluate('gestosTeste.check()');console.log(info);
      for(const group of info.groups){
        const url=await evaluate('gestosTeste.strip("'+group+'")');
        fs.writeFileSync(path.join(out,'gestos-'+group+'-strip.png'),Buffer.from(url.split(',')[1],'base64'));
      }
      assert.deepEqual(errors,[]);return;
    }
    await evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText==='Pular introdução')?.click()");
    await sleep(700);
    await capture('heroi-campanha');
    console.log(await evaluate(`[hero.right,hero.worn,document.body.innerText.slice(0,180)]`));
    const report=await evaluate(`(()=>{
      const canvas=document.createElement('canvas');canvas.width=160;canvas.height=144;
      const ctx=canvas.getContext('2d');
      let frames=0;
      const state={...hero,worn:{armor:'item_armor_heavy_steel',cape:'cape_0',amulet:'item_acc_amulet_anya'}};
      for(const [id,m] of Object.entries(Mostruario.slots.weapons)){
        state.right=id;
        state.upgrades={[id]:{rank:4,element:'fire',runes:['echo']}};
        for(const dir of Piloto.dirs)for(const action of ['idle','walk','sword','heavy','dodge','guard']){
          ctx.clearRect(0,0,160,144);
          if(!HeroiEquipado.draw(ctx,texture,80,104,66,state,{dir,time:2,age:.18,action,walking:action==='walk',distance:21}))throw Error(id);
          if(action==='heavy'||action==='sword'){
            const event={kind:action==='heavy'?'heavy':'light',art:id,recovery:.5,element:'fire',echo:true,x:.4,y:.6,tx:.6,ty:.6};
            for(const ms of [100,180,240,290,350])ArsenalVisual.trail(ctx,event,ms,160,144);
          }
          frames++;
        }
      }
      return frames;
    })()`);
    console.log({frames:report});assert.equal(report,1920);
    await evaluate("document.querySelector('[data-panel=inventory]').click()");
    await sleep(450);await capture('heroi-inventario');
    await evaluate("document.querySelector('[data-folio=character]').click()");
    await until("document.querySelector('.gear-forge')!=null");
    await evaluate("document.querySelector('.gear-forge').open=true");
    for(let i=1;i<=2;i++){
      await until("!!document.querySelector('.gear-forge [data-command=plus]')");
      await evaluate("document.querySelector('.gear-forge [data-command=plus]').click();document.querySelector('.forge-confirm').click()");
      await until("ForjaJogo.read(Estado.carregar('campanha').adv,'weapon_sword_iron').level==="+i);
    }
    await until("document.querySelector('.gear-forge [data-command=plus]')?.disabled&&document.querySelector('.gear-forge [data-command=plus]').textContent.includes('16')");
    for(const [w,h] of [[320,640],[390,844],[1280,720]]){
      await viewport(w,h);await sleep(200);
      const steps=await evaluate(`(()=>{
        const panel=document.querySelector('.gear-forge'),picker=panel.querySelector('.forge-picker select');
        const start=picker.value,advance=d=>panel.querySelector('[data-forge-step="'+d+'"]').click();
        advance(1);const next=picker.value;advance(-1);
        return {changed:next!==start,restored:picker.value===start,overflow:panel.scrollWidth-panel.clientWidth};
      })()`);
      assert.deepEqual(steps,{changed:true,restored:true,overflow:0},'seletor da forja em '+w+'px');
    }
    await capture('heroi-forja');
    await c('Page.reload');await until("typeof window.actors==='undefined'&&document.querySelector('#start')?.onclick!=null&&document.readyState==='complete'");
    assert.equal(await evaluate("ForjaJogo.read(Estado.carregar('campanha').adv,'weapon_sword_iron').level"),2);
    console.log('PASS · reforço +2, exigência do andar 16 e recarga');
    await evaluate(`(()=>{
      const s=Estado.carregar('campanha');s.gold=1000;s.scene='town';Estado.tempo(s,2);
      Estado.dispatch(s,'v:market:choose');Estado.dispatch(s,'v:market:shop:shop_weapons_armor');
      Estado.salvar(s,'campanha');document.querySelector('#secondary').click();
      [...document.querySelectorAll('#panelBody button')].find(b=>b.textContent==='Mercado').click();
    })()`);
    await until("!!document.querySelector('.shop-gear-card[data-pair-item=cape_0]')");
    await evaluate("document.querySelector('.shop-gear-card[data-pair-item=cape_0]').click()");
    await capture('heroi-loja');
    await evaluate(`document.querySelector('[data-shop-buy="smithBuy:cape_0"]').click()`);
    await until("Estado.carregar('teste')?.bag.cape_0===1");
    assert.equal(await evaluate("Estado.carregar('teste').gold"),820);
    console.log('PASS · compra de capa no balcão');
    assert.deepEqual(errors,[]);return;
  }
  await c('Page.navigate',{url:'http://127.0.0.1:8785/protagonista.html'});
  await sleep(650);
  console.log(await evaluate('document.body.innerText.slice(0,160)'),errors);
  await until('typeof ready!=="undefined"&&ready');
  await evaluate('seek(2)');
  await capture('piloto-pagina','png');
  const png=async(name,expression)=>{
    const data=await evaluate(expression);
    fs.writeFileSync(path.join(out,'piloto-'+name+'.png'),Buffer.from(data.split(',')[1],'base64'));
  };
  if(process.argv.includes('--maos')){
    await evaluate(`(()=>{
      const select=id=>{const list=$('#weaponList');list.value=id;list.dispatchEvent(new Event('change'))};
      for(const id of ['weapon_dagger_steel','weapon_sword_blackstone','weapon_axe_steel','weapon_hammer_iron','weapon_spear_steel','weapon_staff_meteoric']){
        select('weapon_sword_iron');$('#tower').click();
        if(!cfg.shield)throw Error('Escudo ausente');
        select(id);
        if(cfg.shield||!$('#shield').disabled||!$('#tower').disabled)throw Error('Escudo permitido para '+id);
      }
      select('weapon_sword_blackstone');cfg.action='heavy';cfg.dir='right';seek(12);
      for(const b of $('#sparkLevels').children){
        b.click();if(Mostruario.cost(Mostruario.read(cfg.id))!==+b.dataset.level)throw Error('Brilho');
      }
      $('#clearForge').click();return true;
    })()`);
    await capture('piloto-maos','png');
    await png('pegadas',`(()=>{
      const el=document.createElement('canvas');el.width=1200;el.height=112*8;
      const c=el.getContext('2d');c.fillStyle='#344b47';c.fillRect(0,0,el.width,el.height);
      ['sword_blackstone','axe_steel','hammer_iron','spear_steel','staff_meteoric','dagger_steel','flail_iron','crossbow_steel'].forEach((model,row)=>Piloto.dirs.forEach((dir,i)=>{
        c.save();c.translate(i*150-6,112*row-9);
        Oficina.paint(c,pics.base,{...cfg,dir,id:'weapon_'+model,action:row===7?'shot':'heavy'},[15,24,17,27,26,19,31,10][row]);c.restore();
      }));
      return el.toDataURL()
    })()`);
    const report=await evaluate(`(()=>{
      const c=buffer.getContext('2d'),clipped=new Set();let tested=0;
      for(const model of ['sword_blackstone','axe_steel','hammer_iron','spear_steel','staff_meteoric','dagger_steel','flail_iron','crossbow_steel','bow_wood','spear_wood']){
        const id='weapon_'+model;Mostruario.set(id,10,'none');
        for(const dir of Piloto.dirs)for(const action of (model.includes('bow')?['aim','shot']:['light','heavy','guard'])){
          for(let f=0;f<Piloto.frames(action,id);f++){
            c.clearRect(0,0,160,144);Oficina.paint(c,pics.base,{...cfg,id,dir,action},f);
            const data=c.getImageData(0,0,160,144).data;tested++;
            for(let j=0;j<160;j++)if(data[j*4+3]||data[(160*143+j)*4+3]||(j<144&&(data[j*640+3]||data[j*640+639])))clipped.add(model+' '+action+' '+dir);
          }
        }
        Mostruario.set(id,0,'none');
      }return {tested,clipped:[...clipped]};
    })()`);
    console.log(report);
    for(const [tag,model,action,dir] of [
      ['montante','sword_blackstone','heavy','right'],['machada','axe_steel','heavy','downright'],
      ['martelo','hammer_iron','heavy','left'],['haste','spear_steel','heavy','right'],['cajado','staff_meteoric','heavy','downleft'],
      ['par','dagger_steel','heavy','right'],['corrente','flail_iron','heavy','right']
    ]){
      await png(tag+'-strip',`(()=>{
        Object.assign(cfg,{id:'weapon_${model}',dir:'${dir}',action:'${action}',shield:false,suit:'leather',element:'none',runes:[]});
        sync();const el=document.createElement('canvas');el.width=600*6;el.height=360*8;
        const c=el.getContext('2d');c.imageSmoothingEnabled=false;
        for(let i=0;i<44;i++){
          frame=i;render();const x=i%6*600,y=Math.floor(i/6)*360;
          c.drawImage(canvas,x,y,600,360);
        }
        return el.toDataURL();
      })()`);
    }
    await png('centelhas-strip',`(()=>{
      const el=document.createElement('canvas');el.width=800*4;el.height=260*11;
      const c=el.getContext('2d');c.imageSmoothingEnabled=false;
      const id='weapon_sword_mithril';
      for(const [i,rank] of [0,3,6,9,10].entries()){
        const trails=new Map();
        Mostruario.set(id,rank,'none');
        for(let j=0;j<44;j++){
          const x=j%4*800+i*160,y=Math.floor(j/4)*260;
          c.fillStyle=i%2?'#233738':'#1b3131';c.fillRect(x,y,160,260);
          const b=buffer.getContext('2d');b.clearRect(0,0,160,144);
          Oficina.paint(b,pics.base,{...cfg,id,dir:'right',action:'heavy',trails,sparkTime:j/40},j);
          c.drawImage(buffer,23,0,116,118,x,y+20,160,163);
          c.textAlign='center';c.font='bold 21px Georgia';c.fillStyle='#ffe6a1';c.fillText('+'+rank,x+80,y+243);
        }
      }return el.toDataURL()
    })()`);
    assert.deepEqual(errors,[]);assert.deepEqual(report.clipped,[]);return;
  }
  if(process.argv.includes('--arsenal')){
    const metrics=await evaluate(`(()=>{
      const click=sel=>document.querySelector(sel).click();
      click('#weapons button:nth-child(2)');cfg.action='light';seek(0);
      click('#elements button:nth-child(2)');click('#runes button:nth-child(2)');click('#runes button:nth-child(4)');
      click('#plus');click('#plus');
      if(span()>=.48||!document.querySelector('#plus').disabled||!document.querySelector('#elements button:nth-child(4)').disabled)throw Error('Regra de custo');
      click('#clearForge');if(span()!==.48||cfg.runes.length)throw Error('Limpeza');
      let tested=0;const clipping=new Set(),c=buffer.getContext('2d');
      for(const [id,item] of Object.entries(Mostruario.slots.weapons)){
        const ranged=['crossbow','bow'].includes(item.family);
        for(const dir of Piloto.dirs)for(const action of (ranged?['shot','aim']:['light','heavy'])){
          const n=Piloto.frames(action,id);
          for(let f=0;f<n;f++){
            const opt={...cfg,id,dir,action,element:'none',shield:!item.two};
            const p=Piloto.pose(opt,f);
            if(!p.limbs.every(l=>l.hand.every(Number.isFinite)))throw Error(id);
            if(Object.keys(Mostruario.slots.weapons).find(k=>Mostruario.slots.weapons[k].family===item.family)!==id)continue;
            tested++;c.clearRect(0,0,160,144);Oficina.paint(c,pics.base,opt,f);
            const data=c.getImageData(0,0,160,144).data;
            for(let j=0;j<160;j++)if(data[j*4+3]||data[(160*143+j)*4+3]||(j<144&&(data[j*640+3]||data[j*640+639])))clipping.add(item.family+' '+action+' '+dir);
          }
        }
      }
      return {tested,clipping:[...clipping]};
    })()`);
    console.log(metrics);
    await evaluate("cfg.action='light';seek(0)");
    await capture('piloto-arsenal','png');
    for(const [tag,items] of Object.entries({
      laminas:['sword','dagger','axe','spear'],
      impacto:['hammer','mace','flail','sword'],
      distancia:['bow','crossbow','staff','wand']
    })){
      await png(tag+'-strip',`(()=>{
        const items=${JSON.stringify(items)},out=document.createElement('canvas');
        out.width=720*8;out.height=480*8;
        const c=out.getContext('2d');c.imageSmoothingEnabled=false;
        const names={sword:'Espada',axe:'Machado',spear:'Lança',dagger:'Adaga',hammer:'Martelo',mace:'Maça',flail:'Mangual',bow:'Arco',crossbow:'Besta',staff:'Cajado',wand:'Varinha'};
        compare=false;background();playing=false;
        for(const [j,family] of items.entries()){
          const id=Object.keys(Mostruario.slots.weapons).find(k=>Mostruario.slots.weapons[k].family===family);
          const ranged=['bow','crossbow'].includes(family);
          const element=({staff:'storm',wand:'frost',bow:'fire',crossbow:'venom'})[family]||'none';
          Mostruario.set(id,0,element);
          Object.assign(cfg,{id,element,dir:'${tag}'==='impacto'?'downright':'right',shield:false,carry:'hand',suit:'leather',dye:['wine','ocean','pine','violet'][j]});
          for(let i=0;i<64;i++){
            const half=i>=28;
            cfg.action=ranged?'shot':half?'heavy':'light';
            const now=(i-(half?28:0))*.05;
            frame=frameAt(now);render();
            const x=i%8*720+(j%2)*360,y=Math.floor(i/8)*480+Math.floor(j/2)*240;
            c.fillStyle='#142828';c.fillRect(x,y,360,240);
            c.drawImage(canvas,55,50,690,386,x+1,y+1,358,201);
            c.fillStyle='#ffe1a1';c.textAlign='center';c.font='bold 16px Georgia';
            c.fillText(names[family]+' · '+Tecnica.label(id,cfg.action,''),x+180,y+225);
          }
        }
        return out.toDataURL()
      })()`);
    }
    await png('punho-strip',`(()=>{
      compare=true;background();Object.assign(cfg,{id:'weapon_sword_mithril',element:'none',dir:'right',action:'light',shield:false,dye:'default'});
      const el=document.createElement('canvas');el.width=640*6;el.height=388*4;const c=el.getContext('2d');c.imageSmoothingEnabled=false;
      for(let i=0;i<24;i++){frame=i;render();c.drawImage(canvas,i%6*640,Math.floor(i/6)*388,640,388)}
      return el.toDataURL();
    })()`);
    assert.deepEqual(errors,[]);
    assert.deepEqual(metrics.clipping,[]);
    for(const hash of ['punho','arsenal']){
      await c('Page.navigate',{url:'http://127.0.0.1:8785/protagonista.html?teste='+hash+'#'+hash});
      await sleep(600);await until("ready&&cfg.id==='weapon_sword_mithril'&&cfg.action==='light'");
      assert.equal(await evaluate('Mostruario.cost(Mostruario.read(cfg.id))'),hash==='arsenal'?10:0);
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--forja')){
    await evaluate(`(()=>{
      const select=(id,value)=>{const b=document.querySelector(id);b.value=value;b.dispatchEvent(new Event('change'))};
      select('#armor','item_armor_heavy_steel');select('#cape','cape_0');select('#neck','item_acc_amulet_anya');
      select('#weaponList','weapon_sword_mithril');document.querySelector('#tower').click();
      document.querySelector('#elements button:nth-child(2)').click();
      for(let i=0;i<9;i++)document.querySelector('#plus').click();
      if(!cfg.shield||cfg.shieldType!=='tower'||Mostruario.read(cfg.id).rank!==8||!document.querySelector('#plus').disabled)throw Error('Forja');
      cfg.action='guard';seek(12);return true;
    })()`);
    await capture('piloto-forja','png');
    await viewport(390,844);await capture('piloto-forja-mobile','png');
    const checks=await evaluate(`(()=>{
      const c=buffer.getContext('2d');
      const {slots}=Mostruario;
      let tested=0;
      for(const id in slots.weapons){
        const isBow=['bow','crossbow'].includes(slots.weapons[id].family);
        for(const dir of Piloto.dirs)for(const action of (isBow?['walk','shot','aim']:['walk','heavy','light'])){
          for(const t of [0,.32,.5,.65,.9]){
            const i=tested++,armor=Object.values(slots.armor)[i%18];
            const opt={...cfg,id,dir,action,shield:!slots.weapons[id].two,suit:armor.style,armorVariant:armor.variant,element:Object.keys(Encanto.palette)[i%4]};
            c.clearRect(0,0,160,144);Oficina.paint(c,pics.base,opt,Math.floor(Piloto.actions[action][1]*t));
          }
        }
      }
      return {tested,width:document.documentElement.scrollWidth};
    })()`);
    console.log(checks);assert.ok(checks.width<=390);
    for(const kind of ['flechas','armaduras','capas']){
      await png(kind+'-strip',`(()=>{
        const el=document.createElement('canvas'),c=el.getContext('2d');
        const shots='${kind}'==='flechas',capes='${kind}'==='capas',n=shots?26:capes?20:32;
        el.width=4*720;el.height=Math.ceil(n/4)*520;
        c.imageSmoothingEnabled=false;
        for(let i=0;i<4;i++){
          const id=shots?'weapon_bow_wood':'weapon_sword_mithril';
          Mostruario.set(id,0,Object.keys(Encanto.palette)[i]);
          Object.assign(cfg,{id,dir:shots?'right':capes?'upleft':'downright',action:shots?'shot':capes?'walk':'guard',carry:'hand',shieldType:i%2?'round':'tower',armor:['item_armor_heavy_steel','item_armor_robe_arcane','item_armor_medium_iron','item_armor_light_leather'][i],suit:['steel','robe','mail','leather'][i],dye:['wine','ocean','violet','pine'][i],cape:'cape_'+i});
          sync();
          for(let f=0;f<n;f++){
            frame=f;render();
            const x=f%4*720+i%2*360,y=Math.floor(f/4)*520+Math.floor(i/2)*260;
            c.fillStyle='#172c2e';c.fillRect(x,y,360,260);
            c.drawImage(canvas,400,70,400,350,x+50,y+1,260,228);
            c.fillStyle='#f6db9d';c.textAlign='center';c.font='bold 16px Georgia';
            c.fillText((shots?['Fogo','Gelo','Eletricidade','Veneno']:capes?['Brasa','Geada','Tempestade','Hera']:['Placas · Torre','Túnica · Redondo','Cota · Torre','Couro · Redondo'])[i],x+180,y+246);
          }
        }return el.toDataURL()
      })()`);
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--escudo')){
    await evaluate(fs.readFileSync(path.join(out,'piloto-escudo-antes.js'),'utf8')+';true');
    await evaluate("Object.assign(cfg,{id:'weapon_sword_mithril',shield:true,action:'walk'});sync();render()");
    for(const [action,dir,label] of [['walk','downright','andar'],['guard','downright','bloquear'],['walk','upleft','volta']]){
      await png('escudo-'+label,`(()=>{
        const el=document.createElement('canvas'),c=el.getContext('2d');
        const opt={...cfg,action:'${action}',dir:'${dir}'},n=Piloto.actions[opt.action][1];
        el.width=4*600;el.height=Math.ceil(n/4)*320;
        c.imageSmoothingEnabled=false;
        for(let f=0;f<n;f++)for(let j=0;j<2;j++){
          const b=buffer.getContext('2d'),x=(f%4)*600+j*300,y=Math.floor(f/4)*320;
          c.fillStyle=j?'#2c4542':'#243937';c.fillRect(x,y,300,320);
          c.fillStyle='#142a29';c.beginPath();c.ellipse(x+150,y+262,49,14,0,0,Math.PI*2);c.fill();
          c.font='bold 18px Georgia';c.fillStyle=j?'#ffda91':'#d9e6db';c.textAlign='center';
          c.fillText(j?'Depois':'Antes',x+150,y+32);
          b.clearRect(0,0,160,144);(j?Oficina:EscudoAntes).paint(b,pics.base,opt,f);
          c.drawImage(buffer,30,18,100,100,x,y,300,300);
        }
        return el.toDataURL()
      })()`);
    }
    await png('escudo-direcoes',`(()=>{
      const el=document.createElement('canvas');el.width=1280;el.height=420;
      const c=el.getContext('2d');c.fillStyle='#344b47';c.fillRect(0,0,1280,420);
      ['walk','guard'].forEach((action,row)=>Piloto.dirs.forEach((dir,i)=>{
        c.save();c.translate(i*160-80,210*row-40);c.scale(2,2);
        Oficina.paint(c,pics.base,{...cfg,action,dir},row?12:2);c.restore();
      }));return el.toDataURL()
    })()`);
    assert.deepEqual(errors,[]);return;
  }
  await png('rumos',`(()=>{
    const el=document.createElement('canvas');el.width=1280;el.height=6*144;
    const c=el.getContext('2d');c.fillStyle='#435653';c.fillRect(0,0,1280,864);
    ['walk','heavy','light','guard','shot','dodge'].forEach((action,row)=>Piloto.dirs.forEach((dir,i)=>{
      c.save();c.translate(i*160,144*row);
      Oficina.paint(c,pics.base,{...cfg,dir,action,id:row===4?'weapon_bow_wood':'weapon_sword_iron',shield:row===3,suit:['base','leather','robe'][row%3]},Math.floor(Piloto.actions[action][1]*.48));c.restore();
    }));
    return el.toDataURL()
  })()`);
  await viewport(390,844);await capture('piloto-mobile','png');
  await evaluate("document.querySelector('#actions button:nth-child(4)').click()");
  await sleep(650);
  await evaluate('playing=false');
  await evaluate("document.querySelector('#weapons button:first-child').click();document.querySelector('#shield').click();document.querySelector('#weapons button:last-child').click()");
  assert.equal(await evaluate("document.querySelector('#shield').disabled"),true);
  await evaluate("document.querySelector('#actions button:last-child').click();document.querySelector('#play').click();document.querySelector('#next').click()");
  assert.equal(await evaluate("frame"),1);
  await evaluate("document.querySelector('#compare').click();document.querySelector('#scale').click();document.querySelector('#compare').click();document.querySelector('#scale').click()");
  assert.equal(await evaluate('compare&&!small'),true);
  await evaluate("document.querySelector('#baseline').value='game';sync();render();document.querySelector('#baseline').value='previous';render()");
  const sequence=await evaluate(`(()=>{
    document.querySelector('#carry button:last-child').click();
    cfg.action='shot';playing=false;
    const phases=[0,15,16,41,42,57].map(i=>{seek(i);return clipAt(frame).action});
    const indices=Array.from({length:58},(_,i)=>{const p=clipAt(i);return frameAt(p.start+(p.local+.5)*p.time/p.n)});
    cfg.carry='hand';return {phases,indices}
  })()`);
  assert.deepEqual(sequence.phases,['draw','draw','shot','shot','store','store']);
  assert.deepEqual(sequence.indices,Array.from({length:58},(_,i)=>i));
  const results=await evaluate(`(()=>{
    const c=buffer.getContext('2d',{willReadFrequently:true});
    let cases=0,total=0;const clipping=new Set();
    for(const suit of ['base','leather','robe'])for(const dir of Piloto.dirs)
    for(const id of ['weapon_sword_iron','weapon_sword_mithril','weapon_bow_wood'])
    for(const shield of id.includes('bow')?[false]:[false,true])
    for(const carry of id.includes('bow')?['hand','back']:['hand']){
      Object.assign(cfg,{dir,suit,id,shield,carry});
      for(const action of moves()){
        cfg.action=action;cases++;
        for(let f=0;f<Piloto.actions[action][1];f++){
          total++;
          const p=Piloto.pose(cfg,f),mount=p.buckler;
          if(!!mount!==shield)throw Error('Estado do escudo incorreto');
          if(mount){
            const l=p.limbs.find(l=>l.s===-1);
            if(mount.brace.some((v,i)=>Math.abs(v-(l.elbow[i]*.35+l.hand[i]*.65))>.001))
              throw Error('Escudo fora do antebraço esquerdo');
            if(action==='walk'&&mount.behind!==['right','downright','up','upright'].includes(dir))
              throw Error('Profundidade incorreta em '+dir);
          }
          if(f===0){c.clearRect(0,0,160,144);original(c,0)}
          c.clearRect(0,0,160,144);Oficina.paint(c,pics.base,cfg,f);
          const data=c.getImageData(0,0,160,144).data;
          if(!data.some(v=>v))throw Error('Quadro vazio');
          for(let i=0;i<160;i++){
            if(data[i*4+3]||data[(160*143+i)*4+3]||(i<144&&(data[i*640+3]||data[i*640+639])))clipping.add(action+' '+dir);
          }
        }
      }
    }
    for(const dir of Piloto.dirs){
      const directions=new Set();
      for(const action in Piloto.evasions){
        const setup={...cfg,dir,action};
        const start=Piloto.pose(setup,0),end=Piloto.pose(setup,15);
        if(start.i!==end.i||Math.hypot(...end.shift)<11)throw Error('Esquiva sem deslocamento');
        directions.add(end.shift.join());
      }
      if(directions.size!==4)throw Error('Esquivas repetidas');
    }
    return {cases,total,clipping:[...clipping]}
  })()`);
  console.log(results);assert.equal(results.cases,3*8*(4*11+20));
  const samples=[
    ['passo','walk','downright','leather','mithril',false],
    ['espada','light','right','leather','mithril',false],
    ['arco','shot','downleft','robe','wood',false],
    ['defesa','guard','downright','base','iron',true],
    ['forte','heavy','right','leather','mithril',false],
    ['guarda','guard','right','leather','iron',true],
    ['pesado','heavy','downright','leather','iron',false],
    ['esquiva','dodge','downright','robe','mithril',false],
    ['recuo','backstep','downright','robe','mithril',false],
    ['esquerda','leftstep','downright','robe','mithril',false],
    ['direita','rightstep','downright','robe','mithril',false],
    ['mira','shot','right','leather','wood',false],
    ['pronto','walk','right','leather','wood',false],
    ['costas','walk','upleft','leather','wood',false,'back'],
    ['saque','draw','left','leather','wood',false,'back'],
    ['ciclo','shot','left','leather','wood',false,'back']
  ];
  for(const [name,action,dir,suit,item,shield,carry='hand'] of samples){
    const id=item==='wood'?'weapon_bow_wood':'weapon_sword_'+item;
    await evaluate('Object.assign(cfg,'+JSON.stringify({action,dir,suit,id,shield,carry})+');frame=0;sync();render();true');
    await png(name+'-strip',`(()=>{
      const el=document.createElement('canvas');el.width=640*5;el.height=Math.ceil(count()/5)*388;
      const c=el.getContext('2d');c.imageSmoothingEnabled=false;
      for(frame=0;frame<count();frame++){
        render();const x=(frame%5)*640,y=Math.floor(frame/5)*388;
        for(let j=0;j<2;j++)c.drawImage(canvas,j*400,0,400,485,x+j*320,y,320,388);
      }
      return el.toDataURL()
    })()`);
    if(name==='passo')for(const layer of ['costas','pernas','bracos','roupa','frente']){
      await png('camada-'+layer,`(()=>{
        const el=document.createElement('canvas');el.width=160*20;el.height=144;
        const c=el.getContext('2d');
        for(let f=0;f<20;f++){Oficina.paint(c,pics.base,cfg,f,'${layer}');c.translate(160,0)}
        return el.toDataURL()
      })()`);
    }
  }
  assert.deepEqual(results.clipping,[]);
  await c('Page.navigate',{url:require('node:url').pathToFileURL(path.join(out,'protagonista-portatil.html')).href});
  await sleep(700);
  assert.equal(await evaluate("typeof embutido!=='undefined'&&ready&&Object.values(pics).every(im=>im.src.startsWith('data:'))"),true);
  console.log('PASS · versão portátil');
  assert.deepEqual(errors,[]);
}
main().catch(e=>{console.error(e,errors);process.exitCode=1}).finally(()=>{proc.kill();server?.close();server?.closeAllConnections();});
