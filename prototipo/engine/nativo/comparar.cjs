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
const raiz=path.resolve(process.argv[2]), jogo=path.join(raiz,'index.html'),editor=path.join(raiz,'editor.html');
const original=process.env.VAALARA_REFERENCIA?path.resolve(process.env.VAALARA_REFERENCIA,'index.html'):path.resolve(__dirname,'../../index.html');
const out=path.resolve(process.argv[3]||path.join(__dirname,'evidencia'));
const {createHash}=require('node:crypto');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const tmp=null;
fs.mkdirSync(out,{recursive:true});
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-nativo-'));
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
      errors.push([params.exceptionDetails.url,params.exceptionDetails.lineNumber,params.exceptionDetails.exception?.description || params.exceptionDetails.text].join(' '));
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
async function main() {
  const {targetId} = await c('Target.createTarget',{url:'about:blank'});
  session = (await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const domain of ['Page','Runtime','Log']) await c(domain+'.enable');
  await c('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
  if(process.argv[4]){
    const novo=path.resolve(process.argv[4],'index.html');
    const abrir=async f=>{
      const url=pathToFileURL(f).href;
      await c('Page.navigate',{url});
      for(let i=0;i<120;i++){if(await evaluate('location.href==='+JSON.stringify(url)+' && document.readyState==="complete"'))break;await sleep(70);}
      await sleep(450);
    };
    for(const f of ['atlas-lunar','bestiario-iso','companheiros','giro-interiores','grimorio','previa-modular','propostas-13','protagonista','livre']){
      await abrir(path.join(raiz,f+'.html'));
      console.log(f,await evaluate('document.title'));
    }
    await abrir(jogo);
    await evaluate('location.hash="gravacoes"');
    await until('!!document.querySelector("dialog[open] > div")?.shadowRoot');
    await abrir(novo);
    assert.deepEqual(await evaluate('[document.querySelector("h1").textContent,Aldeia.label("fertilizer_improved"),Aldeia.label("item_autor_cedro"),CidadeComponentes.porId.get("poste-1").x,Estado.novo().village.buildingLevels.coop]'),['Vale dos Ventos','Adubo do vale','Cedro de Vaalara',106,1]);
    await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await c('Emulation.setTouchEmulationEnabled',{enabled:true});
    const pos=await evaluate('(()=>{const r=document.querySelector("#start").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});
    await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await until('!document.querySelector("#game").hidden && Estado.inspecionar().status==="pronto"');
    await sleep(1500);
    const shot=await c('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'derivado-mobile.png'),Buffer.from(shot.data,'base64'));
    assert.deepEqual(errors,[]);
    console.log('PASS páginas, gravações, derivação e toque emulado');return;
  }
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    Date.now=()=>1797465600000;
    crypto.getRandomValues=valores=>valores.fill(912375);
    let seed=52;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.seedFixa=()=>{seed=52};
    let contador=0;
    const callbacks=new Map();
    window.requestAnimationFrame=f=>{callbacks.set(++contador,f);return contador};
    window.cancelAnimationFrame=id=>callbacks.delete(id);
    window.avancar=()=>{for(const [id,f] of Array.from(callbacks)){callbacks.delete(id);f(2400)}};

    performance.now=()=>2400;
    document.addEventListener('DOMContentLoaded',()=>{
      const style=document.createElement('style');
      style.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
      document.head.append(style);
    });
  `});
  const ir=async file=>{
    const url=pathToFileURL(file).href;
    const {errorText}=await c('Page.navigate',{url});if(errorText)throw Error(errorText);
    await until('location.href==='+JSON.stringify(url)+' && document.readyState==="complete"');
  };
  async function print(nome){
    for(let i=0;i<8;i++){await evaluate('avancar()');await sleep(80);}
    const bytes=Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64');
    fs.writeFileSync(path.join(out,nome+'.png'),bytes);
    return sha(bytes);
  }
  const clicar=seletor=>evaluate('document.querySelector('+JSON.stringify(seletor)+').click()');
  const resultado={base:JSON.parse(fs.readFileSync(path.join(raiz,'projeto.json'),'utf8')).base};
  for(const [tipo,file] of [['original',original],['nativo',jogo]]){
    await ir(file);
    await until('document.querySelector("#start")?.offsetWidth>0');
    await evaluate('avancar()');
    const rotas=await evaluate(`(()=>{
      seedFixa();
      const s=Estado.novo(),lista=[...new Set(Estado.grupos().flatMap(g=>[...g.presets,...(g.biomeJourneys||[])]).map(r=>r[0]))];
      return {inicial:s,rotas:lista.map(id=>{
        const v=Estado.copiaTeste(s,id),d=new Map(),storage={getItem:k=>d.get(k)??null,setItem:(k,x)=>d.set(k,x)};
        const gravou=Estado.salvar(v,'teste',storage);
        const retorno=Estado.inspecionar('teste',storage);
        return {id,v,gravou,status:retorno.status,retomada:retorno.state};
      })};
    })()`);
    const salvar=rotas.rotas.filter(r=>!r.gravou||r.status!=='pronto').map(r=>r.id);
    const estado=Object.fromEntries(rotas.rotas.map(r=>[r.id,sha(JSON.stringify(r))]));
    resultado[tipo]={estado,inicial:sha(JSON.stringify(rotas.inicial)),salvar,imagens:{}};
    const foto=async n=>resultado[tipo].imagens[n]=await print(tipo+'-'+n);
    await sleep(1000);await foto('menu');
    await clicar('#start');
    await until('!document.querySelector("#game").hidden');
    await sleep(900);await foto('inicio');
    for(const [id,nome] of [['farm','Fazenda'],['town','Cindar'],['cave','Caverna']]){
      await evaluate(`document.getElementById('jump').click()`);
      await evaluate(`(()=>{seedFixa();const a=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('Explorar ${nome}'));if(!a)throw Error('Rota ausente');a.click()})()`);
      await sleep(1800);
      await until('Estado.carregar("teste")?.scene==='+JSON.stringify(id));
      await foto(id);
    }
    console.log(tipo,Object.keys(estado).length,'cenários, falhas ao salvar',salvar);
  }
  const {original:ref,nativo:atual}=resultado;
  resultado.diferencas=Object.keys(ref.imagens).filter(k=>ref.imagens[k]!==atual.imagens[k]);
  fs.writeFileSync(path.join(out,'comparacao.json'),JSON.stringify(resultado,null,2));
  console.log('Imagens diferentes',resultado.diferencas);
  assert.deepEqual(Object.keys(ref.estado).filter(k=>atual.estado[k]!==ref.estado[k]),[]);assert.equal(atual.inicial,ref.inicial);
  assert.deepEqual(atual.salvar,[]);assert.deepEqual(resultado.diferencas,[]);
  await ir(editor);
  await until('document.getElementById("titulo")?.value');
  await print('editor');
  const campo=async(sel,v)=>evaluate(`(()=>{const a=document.querySelector(${JSON.stringify(sel)});a.value=${JSON.stringify(v)};a.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await campo('#titulo','Vale dos Ventos');
  await clicar('[data-aba=dados]');
  await campo('[data-dados=registro]','fertilizer_improved');
  await campo('[data-dados=name]','Adubo do vale');
  await print('dados');
  await campo('[data-dados=codigo]','do_vale');
  await clicar('[data-dados=duplicar]');
  await clicar('#desfazer');await clicar('#refazer');
  await clicar('#testar');
  await until('typeof Vaalara!=="undefined" && Vaalara.teste && document.querySelector("#start")?.offsetWidth>0');
  assert.deepEqual(await evaluate('[document.querySelector("h1").textContent,Aldeia.label("fertilizer_improved")]'),['Vale dos Ventos','Adubo do vale']);
  assert.ok(await evaluate('AldeiaDados.items.item_autor_do_vale'));
  await clicar('#start');await until('!document.querySelector("#game").hidden');
  await ir(jogo);
  assert.notEqual(await evaluate('Aldeia.label("fertilizer_improved")'),'Adubo do vale');
  assert.deepEqual(errors,[]);
  console.log('PASS estado, edição, isolamento');
}
main().finally(async () => {
  session = undefined;
  if (proc.pid && proc.exitCode === null) {
    const timer = setTimeout(() => proc.kill(),4000);
    try { await c('Browser.close'); } catch {}
    await fechado;
    clearTimeout(timer);
  }
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-nativo-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  if(tmp && path.dirname(tmp)===path.resolve(os.tmpdir()) && /^vaalara-previa-[a-z0-9]{6}$/i.test(path.basename(tmp))) fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});


