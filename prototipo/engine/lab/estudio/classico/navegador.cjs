/* node navegador.cjs [caminho/para/editor.html] · Chrome/Edge isolado via DevTools Pipe */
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
const tmp = process.argv[2] ? null : fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-previa-'));
if(tmp) require('./criar.cjs').criar(path.join(tmp,'jogo'));
const arquivo = path.resolve(process.argv[2] || path.join(tmp,'jogo','editor.html'));
fs.accessSync(arquivo);
const out = path.join(__dirname,'evidencia');
fs.mkdirSync(out,{recursive:true});
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-classico-'));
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
  const {targetId} = await c('Target.createTarget',{url:'about:blank'});
  session = (await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const domain of ['Page','Runtime','Log']) await c(domain+'.enable');
  await c('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
  const {errorText} = await c('Page.navigate',{url:pathToFileURL(arquivo).href});
  if (errorText) throw Error(errorText);
  const form='document.querySelector("#titulo")';
  await until('document.readyState==="complete" && '+form+'?.value.length>0');
  const escrever=async(seletor,valor)=>evaluate('(()=>{const el=document.querySelector('+JSON.stringify(seletor)+');el.value='+JSON.stringify(valor)+';el.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
  await escrever('#titulo','A fonte dourada');
  await escrever('#registro','Adubo dourado');
  await evaluate('document.querySelector("#grupos button:nth-child(2)").click()');
  await escrever('#campos input[type=number]',3);
  await evaluate('document.querySelector("#grupos button:nth-child(3)").click()');
  await escrever('#registro','Alaric da Fonte');
  await evaluate('document.querySelector("#grupos button:nth-child(4)").click()');
  await escrever('#campos input[type=number]',1.3);
  await capture('classico-editor');
  await evaluate('document.getElementById("jogar").click()');
  await sleep(500);
  await until('document.readyState==="complete" && document.querySelector("#start")?.offsetWidth>0');
  assert.deepEqual(await evaluate('[document.querySelector("h1").textContent,Aldeia.label("fertilizer_improved"),AldeiaDados.recipes.recipe_arcane_robe.qty,AldeiaDados.people.npc_alaric.name,AldeiaDados.shops.shop_blacksmith.buy]'),['A fonte dourada','Adubo dourado',3,'Alaric da Fonte',1.3]);
  await capture('classico-titulo');
  await evaluate('document.querySelector("#start").click()');
  await until('document.querySelector("#world")?.offsetWidth>0 && !document.querySelector("#game").hidden');
  await sleep(1200);
  assert.equal(await evaluate('Estado.salvarExtra("prova",42) && Estado.lerExtra("prova",0)===42 && !Object.keys(localStorage).some(k=>k.startsWith("cindars-hope."))'),true);
  await capture('classico-jogo');
  assert.deepEqual(errors,[]);
  console.log('PASS · '+arquivo+' · '+out);
}
main().finally(async () => {
  session = undefined;
  if (proc.pid && proc.exitCode === null) {
    const timer = setTimeout(() => proc.kill(),4000);
    try { await c('Browser.close'); } catch {}
    await fechado;
    clearTimeout(timer);
  }
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-classico-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  if(tmp && path.dirname(tmp)===path.resolve(os.tmpdir()) && /^vaalara-previa-[a-z0-9]{6}$/i.test(path.basename(tmp))) fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});


