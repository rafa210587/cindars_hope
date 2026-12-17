/* node navegador.cjs [editor-portatil.html] · Chrome/Edge isolado via DevTools Pipe */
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
const arquivo = path.resolve(process.argv[2] || path.join(__dirname,'index.html'));
fs.accessSync(arquivo);
const out = path.join(__dirname,'evidencia');
fs.mkdirSync(out,{recursive:true});
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-lab-'));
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
async function mapa(x,y) {
  const ponto = await evaluate(`(() => {
    const canvas = document.querySelector('canvas[width="900"][height="590"]');
    canvas.scrollIntoView({block:'nearest'});
    const r = canvas.getBoundingClientRect();
    return {x:r.left+r.width*${x}/900,y:r.top+r.height*${y}/590};
  })()`);
  for (const type of ['mousePressed','mouseReleased'])
    await c('Input.dispatchMouseEvent',{type,...ponto,button:'left',clickCount:1});
}
async function main() {
  const {targetId} = await c('Target.createTarget',{url:'about:blank'});
  session = (await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const domain of ['Page','Runtime','Log']) await c(domain+'.enable');
  await c('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
  const {errorText} = await c('Page.navigate',{url:pathToFileURL(arquivo).href});
  if (errorText) throw Error(errorText);
  const vila = 'document.querySelector("#regiao")?.textContent === "Vila das Fontes"';
  const jogar = 'document.querySelector("#jogar")';
  await until('document.readyState === "complete" && '+jogar+'?.offsetWidth > 0 && !'+jogar+'.disabled');
  await capture('editor');
  await evaluate(jogar+'.click()');
  await until(vila);
  await mapa(450,130+2*24); // Casa na coluna 1 e linha 1.
  await until('document.querySelector("#regiao")?.textContent === "Cabana"');
  await capture('interior');
  await mapa(450,518);
  await until(vila);
  await evaluate(jogar+'.click()');
  async function clicar(texto,seletor='#partida button') {
    const ok=await evaluate('(()=>{const b=[...document.querySelectorAll('+JSON.stringify(seletor)+')].find(b=>b.textContent.trim()==='+JSON.stringify(texto)+'); if(!b)return false;b.click();return true})()');
    if(!ok)throw Error('Botão ausente '+texto+' '+await evaluate('document.body.innerText.slice(-600)'));
    if(seletor==='#partida button')await until('document.querySelector("canvas").getAttribute("aria-busy")==="false"');
  }
  for(const aba of ['História','Regras','Efeitos','Mapa']){
    await clicar(aba,'#abas button');
    assert.ok(await evaluate('document.querySelectorAll("#painel input").length>0'));
  }
  await evaluate(jogar+'.click()');
  for(const label of ['↗ Frutas','↗ Frutas','↗ Caio','Salvar','Reiniciar','Continuar'])
    await clicar(label);
  assert.match(await evaluate('document.querySelector("#objetivo").textContent'),/2\/2/);
  for(const label of ['↗ Horta','Plantar','Regar','Dormir','Colher','↗ Caio'])await clicar(label);
  await until('document.querySelector("#meta").textContent==="Aventura concluída"');
  await capture('colheita');
  await evaluate(jogar+'.click()');
  await clicar('A guarda de Âmbar','#painel button');
  await evaluate(jogar+'.click()');
  for(const label of ['↗ Desfiladeiro','↗ Minério','Forjar espada','Equipar','↗ Posto da guarda','↗ Breno','↗ Desfiladeiro','↗ Criatura'])await clicar(label);
  await capture('combate');
  for(const label of ['Magia','Atacar','↗ Posto da guarda','↗ Breno'])await clicar(label);
  await until('document.querySelector("#meta").textContent==="Aventura concluída"');
  await evaluate(jogar+'.click()');
  await clicar('O pomar do vale','#painel button');
  if (process.argv[2]) {
    await evaluate(`(() => {
      // Mantém o blob disponível até a navegação na mesma aba.
      URL.revokeObjectURL = () => {};
      HTMLAnchorElement.prototype.click = function () { window.publicado = this.href; };
      document.querySelector('#publicar').click();
    })()`);
    await until('window.publicado?.startsWith("blob:")');
    if(process.argv[3]==='--exemplos'){
      async function exemplo(nome,regiao){
        const html=await evaluate('fetch(window.publicado).then(r=>r.text())');
        assert.ok(html.includes('id="dados-jogo"'));
        const destino=path.join(path.dirname(arquivo),nome+'.html');
        if(fs.existsSync(destino))assert.ok(fs.readFileSync(destino,'utf8')===html,'Arquivo diferente no destino '+destino);
        else fs.writeFileSync(destino,html,{flag:'wx'});
        await c('Page.navigate',{url:pathToFileURL(destino).href});
        await until('document.readyState==="complete" && document.querySelector("#regiao")?.textContent==='+JSON.stringify(regiao)+' && '+jogar+'.hidden');
        await until('document.querySelector("#guia button")!==null');
        await clicar('↗ Frutas');
        await until('document.querySelector("#bolsa").textContent.includes("Frutas 1")');
        await c('Page.navigate',{url:pathToFileURL(arquivo).href});
        await until('document.readyState==="complete" && '+jogar+'?.offsetWidth>0');
      }
      await exemplo('O-Pomar-do-Vale','Vila das Fontes');
      await clicar('A guarda de Âmbar','#painel button');
      await evaluate('HTMLAnchorElement.prototype.click=function(){window.publicado=this.href};document.querySelector("#publicar").click()');
      await exemplo('A-Guarda-de-Ambar','Posto da guarda');
      await clicar('O pomar do vale','#painel button');
      await evaluate('HTMLAnchorElement.prototype.click=function(){window.publicado=this.href};document.querySelector("#publicar").click()');
    }
    await evaluate('location.assign(window.publicado)');
    await until('location.protocol === "blob:" && document.readyState === "complete" && '+jogar+'?.hidden && '+vila);
    await capture('partida');
  }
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
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-lab-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});


