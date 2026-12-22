/* Smoke por DevTools Pipe. Usa somente Node e um Chrome/Edge instalado. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(fs.existsSync);
if(!exe)throw Error('Defina CHROME_PATH para um navegador Chromium.');
const base=path.resolve('prototipo'),out=path.join(base,'evidencia');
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
async function load(){await c('Page.navigate',{url:process.env.PROTO_LOCAL_HTTP==='1'?'http://127.0.0.1:8785/':pathToFileURL(path.join(base,'index.html')).href});await until('document.readyState==="complete" && !!globalThis.Mundo');}
async function main(){
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Runtime.enable');await c('Log.enable');await c('Page.enable');await viewport(1280,800);await load();

  const result=await evaluate(`(()=>{
    const s=Estado.novo();s.adv.world=713;s.scene='cave';const rows=[],key="cindars-hope.web.v1.campanha";
    for(let i=1;i<=101;i++){
      s.adv.floor=i;Aventura.view(s);
      if(i>1&&i%5&&i!==101)continue;
      const chars=JSON.stringify(s).length,raw=localStorage.getItem(key);
      const t=performance.now(),save=Estado.salvar(s),dt=performance.now()-t;
      const previousCopy=localStorage.getItem('cindars-hope.web.v1.teste');
      const clone=JSON.parse(JSON.stringify(s)),dual=Estado.salvar(clone,'teste');
      const t2=performance.now();Estado.dispatch(s,'pack:select:0');const action=performance.now()-t2;
      let error='';
      if(!dual){try{localStorage.setItem('cindars-hope.web.v1.teste',JSON.stringify(clone));}catch(e){error=e.name;}}
      rows.push({i,chars,save,error,previousCopyFloor:previousCopy?JSON.parse(previousCopy).adv.floor:null,previousCopyIntact:previousCopy&&!dual?localStorage.getItem('cindars-hope.web.v1.teste')===previousCopy:null,ms:+dt.toFixed(1),dual,actionMs:+action.toFixed(1),restored:Estado.carregar()?.adv.floor});
      if(!dual)localStorage.removeItem('cindars-hope.web.v1.teste');
    }
    return rows;
  })()`);
  console.log(JSON.stringify(result));fs.writeFileSync(path.join(out,'playtest-integral','persistencia.json'),JSON.stringify(result,null,2));
}
main().catch(e=>{console.error(e);if(errors.length)console.error(errors.join("\n"));process.exitCode=1;}).finally(async()=>{try{await c('Browser.close',{},undefined);}catch{}proc.kill();});
