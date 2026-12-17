/* node mundo-navegador.cjs editor.html pasta-capturas · Chrome/Edge isolado via DevTools Pipe */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {spawn} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const exe = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome'
].find(fs.existsSync);
if (!exe) throw Error('Defina CHROME_PATH para um navegador Chromium.');
const arquivo = path.resolve(process.argv[2] || path.join(__dirname,'editor.html'));
fs.accessSync(arquivo);
const out = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(),'mundo-capturas-'));
fs.mkdirSync(out,{recursive:true});
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-mundo-'));
const proc = spawn(exe,[
  '--headless','--mute-audio','--disable-gpu','--disable-extensions','--no-first-run',
  '--disable-background-networking','--disable-sync','--remote-debugging-pipe',
  '--user-data-dir='+profile,'about:blank'
],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
const waiting = new Map(), errors = [];
let id = 0, buf = Buffer.alloc(0), session, stderr = '';
proc.stderr.on('data',d => stderr = (stderr+d).slice(-3000));
function parar(erro) {
  for (const cb of waiting.values()) cb.reject(erro);
  waiting.clear();
}
proc.on('error',parar);
proc.stdio[3].on('error',parar);
const fechado = new Promise(resolve => proc.once('close',() => {
  parar(Error('Navegador encerrou. '+stderr));
  resolve();
}));
proc.stdio[4].on('data',d => {
  buf = Buffer.concat([buf,d]);
  let end;
  while ((end = buf.indexOf(0)) >= 0) {
    const {id,method,params,result,error} = JSON.parse(buf.subarray(0,end));
    buf = buf.subarray(end+1);
    const cb = waiting.get(id);
    if (cb) error ? cb.reject(Error(error.message)) : cb.resolve(result);
    if (method === 'Runtime.exceptionThrown')
      errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if (method === 'Log.entryAdded' && params.entry.level === 'error')
      errors.push(params.entry.text+' '+(params.entry.url || ''));
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error')
      errors.push(params.args.map(arg => arg.value ?? arg.description).join(' '));
  }
});
function c(method,params={}) {
  const atual = ++id;
  let timer;
  return new Promise((resolve,reject) => {
    timer = setTimeout(() => reject(Error('Tempo esgotado em '+method+' '+stderr)),12000);
    waiting.set(atual,{resolve,reject});
    proc.stdio[3].write(JSON.stringify({id:atual,method,params,sessionId:session})+'\0');
  }).finally(() => { clearTimeout(timer); waiting.delete(atual); });
}
async function evaluate(expression) {
  const r = await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
async function until(expr) {
  for (let i=0;i<160;i++) {
    assert.deepEqual(errors,[]);
    if (await evaluate(expr)) return;
    await sleep(75);
  }
  throw Error('Condição ausente · '+expr+' · '+await evaluate('document.body.innerText.slice(-500)'));
}
async function capture(nome) {
  await sleep(250);
  const shot = await c('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(out,nome+'.png'),Buffer.from(shot.data,'base64'));
}
async function main() {
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});
  session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const nome of ['Page','Runtime','Log']) await c(nome+'.enable');
  await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1040,deviceScaleFactor:1,mobile:false});
  await c('Page.navigate',{url:pathToFileURL(arquivo).href});
  await until('document.readyState==="complete" && document.querySelector("[data-aba=mundo]")');
  await evaluate('document.querySelector("[data-aba=mundo]").click()');
  const status='document.querySelector("#conteudo [role=status]")?.textContent';
  await until(status+'?.startsWith("Prévia do jogo")');
  async function mudar(seletor,valor) {
    await evaluate(`(() => {
      const e=document.querySelector(${JSON.stringify(seletor)});
      e.value=${JSON.stringify(valor)};
      if (!e.value) throw Error("Controle indisponível: "+e.outerHTML.slice(0,90));
      e.dispatchEvent(new Event("change"));
    })()`);
  }
  async function conferir(nome) {
    await sleep(1050);
    await capture('mundo-'+nome);
    assert.match(await evaluate(status),/^(Prévia do jogo|Alteração aplicada)/);
    assert.deepEqual(errors,[]);
  }
  await conferir('farm');
  const mapas=await evaluate('BaseNativa.mundo.mapas.map(m=>m.id)');
  for (const id of mapas) {
    await mudar('#regiao-mundo',id);
    await sleep(180);
    assert.match(await evaluate(status),/^Prévia do jogo/,'Falha de prévia em '+id+' · '+await evaluate(status));
    assert.deepEqual(errors,[]);
  }
  await mudar('#regiao-mundo','town');
  await mudar('#conteudo article select','poste-1');
  await mudar('#conteudo article input[type=number]',106);
  await conferir('town');
  await mudar('#regiao-mundo','House_Inn');
  await mudar('#conteudo article input[type=number]',545);
  await conferir('inn');
  await mudar('#regiao-mundo','coop');
  await sleep(450);
  const pos=await evaluate(`(() => {
    const r=document.querySelector('#conteudo iframe').getBoundingClientRect();
    const m=BaseNativa.mundo.mapas.find(m=>m.id==='coop'), o=m.pecas[1];
    const k=Math.min((r.width-2)/(m.w+28),(r.height-2)/(m.h+66));
    return {x:r.left+r.width/2+(o.x-m.w/2)*k,y:r.top+r.height/2+(o.y+47-8-(m.h+66)/2)*k,k};
  })()`);
  for(const type of ['mousePressed','mouseMoved','mouseReleased']) {
    await c('Input.dispatchMouseEvent',{type,x:pos.x+(type==='mousePressed'?0:4*pos.k),y:pos.y,
      button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
  }
  await until('document.querySelector("#conteudo article select").value==="movel-1" && document.querySelector("#conteudo article input[type=number]").valueAsNumber===68');
  await mudar('#conteudo article input[type=number]',65);
  await conferir('coop');
  await mudar('#regiao-mundo','south');
  await mudar('#conteudo article label:nth-of-type(2) select','1');
  await conferir('south');
  const mod=await evaluate(`(async()=>{
    HTMLAnchorElement.prototype.click=function(){window.resultado=this.href};
    document.querySelector('#baixar').click();
    return (await (await fetch(window.resultado)).json()).mundo;
  })()`);
  assert.equal(mod.pecas.town['poste-1'].x,106);
  assert.equal(mod.pecas.House_Inn['movel-0'].x,545);
  assert.equal(mod.pecas.coop['movel-1'].x,65);
  assert.equal(mod.construcoes.mill.nivel,1);
  await evaluate('document.querySelector("#testar").click()');
  await until('document.readyState==="complete" && globalThis.Vaalara?.teste && globalThis.Mundo');
  assert.deepEqual(await evaluate(`[CidadeComponentes.porId.get('poste-1').x,
    Mundo.interiorGeo({house:'House_Inn'}).furniture[0].x,
    AnexosFazenda.planos.coop.objetos[1].x,Estado.novo().village.buildingLevels.mill]`),[106,545,65,1]);
  assert.deepEqual(errors,[]);
  console.log('PASS · '+mapas.length+' prévias, arraste e projeto testado · '+out);
}
main().finally(async () => {
  session = undefined;
  if (proc.pid && proc.exitCode === null) {
    const timer = setTimeout(() => proc.kill(),4000);
    try { await c('Browser.close'); } catch {}
    await fechado;
    clearTimeout(timer);
  }
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-mundo-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});




