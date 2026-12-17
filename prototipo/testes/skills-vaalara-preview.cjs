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
const waiting=new Map(),errors=[];let counter=0,buf=Buffer.alloc(0),session,stderr='';
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-3000));
proc.on('exit',()=>{for(const f of waiting.values()){clearTimeout(f.timer);f.reject(Error('Navegador encerrou. '+stderr));}waiting.clear();});
proc.stdio[4].on('data',d=>{
  buf=Buffer.concat([buf,d]);let end;
  while((end=buf.indexOf(0))>=0){const msg=JSON.parse(buf.subarray(0,end));buf=buf.subarray(end+1);
    if(msg.id){const cb=waiting.get(msg.id);if(cb){waiting.delete(msg.id);clearTimeout(cb.timer);if(msg.error)cb.reject(Error(msg.error.message));else cb.resolve(msg.result);}}
    if(msg.method==='Network.loadingFailed'&&msg.params.type==='Script')console.log(msg.params.errorText);
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text);
  }
});
function c(method,params={},sid=session){const id=++counter;return new Promise((resolve,reject)=>{
  const timeout=method==='Runtime.evaluate'&&process.argv.includes('--companhia')?240000:90000;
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
    fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data));
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  return 'http://127.0.0.1:'+server.address().port+'/index.html';
}
async function main(){
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Runtime.enable');await c('Page.enable');await viewport(1200,900);
  await c('Page.navigate',{url:await battleUrl()});
  await until('typeof HeroiEquipado!=="undefined"');
  const url=await evaluate(`(async()=>{
    const base=new Image();base.src='arte/personagem.png';await base.decode();
    const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=730;
    const ctx=canvas.getContext('2d'),W=3072,H=2048;
    ctx.fillStyle='#10191f';ctx.fillRect(0,0,1120,730);
    ctx.font='bold 20px Georgia';ctx.fillStyle='#ffdfa1';ctx.fillText('VAALARA',18,36);
    ctx.font='14px Georgia';ctx.fillStyle='#d5ddd0';ctx.textAlign='center';
    ['Preparação','Emissão','Impacto','Dissipação'].forEach((label,j)=>ctx.fillText(label,313+j*230,34));
    for(const [i,id] of ['C06','D05','M05','S08','O03'].entries()){
      const d=Grimorio.catalog[id],wind=PoderesVisuais.windMs(d);
      const actor={right:i===1?'weapon_bow_basic':'weapon_sword_iron',clock:0,worn:{},upgrades:{}};
      GestosEquipados.threat(actor);
      const dir=i===1?'left':i===3?'downright':'right';
      ctx.textAlign='left';ctx.fillStyle=GrimorioDados.trees[i].color;
      ctx.font='bold 13px system-ui';ctx.fillText(id+'  /  '+wind+' ms',18,105+i*134);
      ctx.fillStyle='#f4e8d1';ctx.font='bold 16px Georgia';ctx.fillText(d.name,18,128+i*134);
      for(const [j,age] of [wind*.28,wind*.84,wind+72,wind+390].entries()){
        ctx.save();ctx.translate(200+j*230,51+i*134);
        ctx.fillStyle='#233135';ctx.fillRect(0,0,226,130);
        ctx.beginPath();ctx.rect(0,0,226,130);ctx.clip();
        ctx.strokeStyle='#2c4142';
        for(let k=-300;k<400;k+=64)for(const side of [-1,1]){
          ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k+260*side,130);ctx.stroke();
        }
        const x=i===1?169:i===0?80:55,y=i===3?71:90,u=i===1?58:i===0?126:i===3?107:163,v=i===3?106:90;
        const ev={kind:'grim',scene:'cave',art:d.action,x:x/W,y:y/H,tx:u/W,ty:v/H,radius:32,rank:1,step:0};
        const input={action:PoderesVisuais.pose(d.action),skill:d.action,equipment:actor,dir,weapon:actor.right,age:age/1000,distance:0,idleTime:0};
        input.pose=PersonagemAnimado.pose(input);
        for(const px of [x,u]){
          ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(px,px===x?y:v,16,5,0,0,Math.PI*2);ctx.fill();
        }
        ctx.fillStyle='#6b4334';ctx.fillRect(u-3,v-33,6,34);ctx.fillRect(u-13,v-30,26,5);
        for(const [w,c] of [[18,'#9f6750'],[12,'#e6b771'],[6,'#8a432b']]){ctx.fillStyle=c;ctx.fillRect(u-w/2,v-20-w/2,w,w);}
        if(!HeroiEquipado.draw(ctx,base,x,y,48,actor,input))throw Error(id+' pose ausente');
        PoderesVisuais.drawTechnique(ctx,ev,age,W,H);
        if(age>=wind)PoderesVisuais.drawTechnique(ctx,{...ev,kind:'grimPulse',code:id},age-wind,W,H);
        ctx.restore();
      }
    }
    return canvas.toDataURL();
  })()`);
  fs.writeFileSync(path.join(out,'skills-vaalara.png'),Buffer.from(url.split(',')[1],'base64'));
  assert.deepEqual(errors,[]);
}
main().catch(e=>{console.error(e,errors);process.exitCode=1}).finally(()=>{proc.kill();server?.close();});
