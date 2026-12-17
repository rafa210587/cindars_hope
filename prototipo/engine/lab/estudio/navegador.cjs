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
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-estudio-'));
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
const Modelos = require('./modelos');
const arquivoURL = pathToFileURL(arquivo).href;
const jogar = 'document.querySelector("#jogar")';
const meta = 'document.querySelector("#meta")?.textContent';
const pronto = 'document.readyState==="complete"';
const mapaAtual = nome => 'document.querySelector("#regiao")?.textContent==='+JSON.stringify(nome);
const livre = 'document.querySelector("canvas")?.getAttribute("aria-busy")!=="true"';
async function clicar(seletor) {
  const q = 'document.querySelector('+JSON.stringify(seletor)+')';
  await until(q+' && !'+q+'.disabled');
  await evaluate(q+'.click()');
  await until(livre);
}
async function botao(nome,seletor='button') {
  const busca = '[...document.querySelectorAll('+JSON.stringify(seletor)+')].find(b=>b.textContent.trim()==='+JSON.stringify(nome)+')';
  await until('!!'+busca);
  await evaluate(busca+'.click()');
}
const aba = nome => botao(nome,'#abas button');
const acao = id => clicar('#acoes button[data-acao="'+id+'"]');
const vencer = () => until(meta+'?.includes("Aventura concluída")');
async function abrirEditor() {
  const {errorText} = await c('Page.navigate',{url:arquivoURL});
  if (errorText) throw Error(errorText);
  await until('location.href==='+JSON.stringify(arquivoURL)+' && '+pronto+' && '+jogar+'?.offsetWidth>0 && !'+jogar+'.disabled');
}
async function selecionar(guerra) {
  await aba('Projeto');
  await clicar(guerra?'#modelo1':'#modelo0');
  await aba('Mapa');
}
function roteiro(guerra) {
  const p = Modelos.criar(guerra);
  const mapa = id => p.mapas.find(m => m.id===id);
  const onde = id => until(mapaAtual(mapa(id).nome));
  async function visitar(local,tipo,ref='',indice=0) {
    await onde(local);
    const alvo = mapa(local).objetos.filter(o => o.tipo===tipo && o.ref===ref)[indice];
    assert.ok(alvo,'Falta '+tipo+' '+ref+' em '+local);
    const seletor = '#destinos button[data-obj="'+alvo.id+'"]';
    await clicar(seletor);
    if (tipo==='recurso') await until('!document.querySelector('+JSON.stringify(seletor)+')');
  }
  async function porta(de,ref,para) {
    await visitar(de,'porta',ref);
    await onde(para);
  }
  return {onde,visitar,porta};
}
async function editar() {
  await aba('História');
  await botao('Adicionar personagem');
  const novo = '[...document.querySelectorAll("details")].find(d=>d.querySelector("summary")?.textContent==="Novo personagem")';
  await until('!!'+novo);
  await evaluate(novo+'.querySelector("input").value="Nara";'+novo+'.querySelector("input").dispatchEvent(new Event("change",{bubbles:true}))');
  const nara = novo.replace('Novo personagem','Nara');
  await until('!!'+nara);
  await evaluate('[...'+nara+'.querySelectorAll("button")].find(b=>b.textContent==="Remover personagem").click()');
  await until('!'+nara);
  for (const nome of ['Aventura','Campo','Mídia','Projeto','Mapa']) await aba(nome);
  await selecionar(false);
}
async function pomar() {
  const {visitar,porta,onde} = roteiro(false);
  await clicar('#jogar');
  await porta('vila','lar','lar');
  await capture('interior');
  await clicar('#gravar');
  await clicar('#reiniciar');
  await onde('vila');
  await clicar('#continuar');
  await onde('lar');
  await porta('lar','lar','vila');
  await visitar('vila','recurso','fruta');
  await visitar('vila','recurso','fruta',1);
  await visitar('vila','npc','caio');
  await acao('h/fala:ajuda');
  await acao('h/fala:depois');
  await visitar('vila','horta');
  await acao('c/plantar:pomar');
  await acao('c/regar');
  await acao('dormir');
  await visitar('vila','horta');
  await acao('c/colher');
  await visitar('vila','npc','caio');
  await vencer();
  await capture('colheita');
  await clicar('#jogar');
}
async function guarda() {
  const {visitar,porta} = roteiro(true);
  await selecionar(true);
  await clicar('#jogar');
  await porta('vila','trilha','serra');
  await visitar('serra','recurso','minerio');
  await porta('serra','trilha','vila');
  await porta('vila','loja','loja');
  await visitar('loja','forja');
  await acao('a/forjar:espada');
  await acao('a/equipar:espada');
  await porta('loja','loja','vila');
  await visitar('vila','npc','breno');
  await porta('vila','trilha','serra');
  await visitar('serra','inimigo','limo');
  await until('!!document.querySelector(\'#acoes button[data-acao="a/atacar"]\')');
  await capture('combate');
  await acao('a/magia:faisca');
  await acao('a/atacar');
  await porta('serra','trilha','vila');
  await visitar('vila','npc','breno');
  await vencer();
  await clicar('#jogar');
}
async function publicar(guerra,modelo,nomeExtra) {
  if(modelo){
    await aba('Projeto');
    await clicar(modelo);
    await aba('Mapa');
    await capture(nomeExtra+'-editor');
  }else await selecionar(guerra);
  await evaluate(`(() => {
    URL.revokeObjectURL = () => {};
    HTMLAnchorElement.prototype.click = function () { window.publicado = this.href; };
    document.querySelector('#publicar').click();
  })()`);
  await until('window.publicado?.startsWith("blob:")');
  if (process.argv.includes('--exemplos')) {
    const html = await evaluate('fetch(window.publicado).then(r=>r.text())');
    const nome = nomeExtra || (guerra?'A-Guarda-de-Ambar':'O-Pomar-do-Vale');
    const destino = path.join(path.dirname(arquivo),nome+'.html');
    if (fs.existsSync(destino)) assert.ok(fs.readFileSync(destino,'utf8')===html,'Arquivo diferente no destino '+destino);
    else fs.writeFileSync(destino,html,{flag:'wx'});
    const {errorText} = await c('Page.navigate',{url:pathToFileURL(destino).href});
    if (errorText) throw Error(errorText);
  } else {
    await evaluate('location.assign(window.publicado)');
  }
  await until('location.href!=='+JSON.stringify(arquivoURL)+' && '+pronto+' && '+jogar+'?.hidden');
  if(modelo){await capture(nomeExtra);return;}
  const {visitar} = roteiro(guerra);
  await visitar('vila','recurso','fruta');
  await capture(guerra?'guarda':'partida');
}

  async function autoria(){
    await clicar('#novo');
    await aba('Mídia');
    const {root}=await c('DOM.getDocument');
    const {nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:'#painel input[accept="image/png"]'});
    await c('DOM.setFileInputFiles',{nodeId,files:[path.resolve(__dirname,'arte/clockwork_guard.png')]});
    await until('document.querySelector("#painel legend")?.textContent==="clockwork_guard"');
    await until('document.querySelector("#painel canvas")?.width===240');
    await aba('Projeto');
    await evaluate(`(()=>{
      const hero=document.querySelector('#painel select');
      hero.value='sprite_1';hero.dispatchEvent(new Event('change'));
      const nome=document.querySelector('#painel input');nome.value='Vale </script> do Sol';nome.dispatchEvent(new Event('change'));
    })()`);
    await aba('Mapa');
    await clicar('#pecas [data-tipo="arvore"]');
    const pt=await evaluate(`(()=>{const r=document.querySelector("canvas").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*0.36}})()`);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...pt,button:'left',clickCount:1});
    await until('document.querySelector("#aviso").textContent.includes("atualizado")');
    await clicar('#voltar');await clicar('#refazer');
    await evaluate(`(()=>{
      HTMLAnchorElement.prototype.click=function(){window.projetoJSON=this.href};
      document.querySelector('#exportar').click();
    })()`);
    const autor=await evaluate('fetch(window.projetoJSON).then(r=>r.json())');
    assert.equal(autor.heroi,'sprite_1');
    assert.equal(autor.mapas[0].objetos[0].tipo,'arvore');
    await clicar('#novo');
    await evaluate(`(async()=>{
      const arquivo=document.querySelector('#arquivo');
      const transfer=new DataTransfer();
      transfer.items.add(new File([await (await fetch(window.projetoJSON)).blob()],'meu.json'));
      arquivo.files=transfer.files;arquivo.dispatchEvent(new Event('change'));
    })()`);
    await until('document.querySelector("#status").textContent.includes("Vale </script> do Sol")');
    if(process.argv[2]){
      await clicar('#publicar');
      await evaluate('location.assign(window.projetoJSON)');
      await until('document.title==="Vale </script> do Sol" && document.querySelector("#jogar")?.hidden');
      await capture('autoria');
      await abrirEditor();
    }
    await selecionar(false);
  }

async function toqueEmFruta() {
  await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  try {
    const fruta=Modelos.criar().mapas[0].objetos.find(o=>o.ref==='fruta');
    const seletor='#destinos button[data-obj="'+fruta.id+'"]';
    const botao='document.querySelector('+JSON.stringify(seletor)+')';
    await until(botao+'?.offsetWidth>0');
    await evaluate(botao+'.scrollIntoView({block:"center",behavior:"instant"})');
    await sleep(150);
    const ponto=await evaluate(`(() => {
      const b=${botao}, r=b.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      if (!b.contains(document.elementFromPoint(x,y))) throw Error('Destino encoberto no celular.');
      return {x,y};
    })()`);
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[ponto]});
    await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await until('!'+botao+' && '+livre);
    await evaluate('window.scrollTo(0,0)');
    await capture('mobile');
    assert.ok(await evaluate('innerWidth===390 && document.documentElement.scrollWidth<=390'),
      'Conteúdo excede 390 px de largura em modo móvel.');
  } finally {
    await c('Emulation.setTouchEmulationEnabled',{enabled:false});
    await c('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
  }
}
async function oficios() {
  await aba('Projeto');
  await clicar('#modelo4');
  for (const nome of ['Ação','Produção','Ambiente','Interface','Ferramentas','Sociedade']) await aba(nome);
  await until('!!document.querySelector("#painel svg path")');
  await capture('sociedade');
  await aba('Mapa');
  await clicar('#jogar');
  const {visitar,porta,onde}=roteiro(false);
  await onde('vila');
  await toqueEmFruta();
  await visitar('vila','npc','caio');
  await acao('soc/feira');
  const objetivo='document.querySelector("#objetivo").textContent';
  await until(objetivo+'.includes("Mostre uma fruta")');
  async function gravar() {
    await clicar('#gravar');
    await until('!document.querySelector("#gravar").disabled');
  }
  await gravar();
  await porta('vila','lar','lar');
  await gravar();
  await clicar('#reiniciar');
  await clicar('#continuar');
  await onde('lar');
  await clicar('#reserva');
  await onde('vila');
  await until(objetivo+'.includes("Mostre uma fruta")');
  await visitar('vila','npc','lia');
  await acao('soc/entrega');
  await vencer();
  await capture('final-feira');
  await porta('vila','trilha','serra');
  await visitar('serra','inimigo','limo');
  await until('document.querySelector("#acoes").textContent.includes("K ·")');
  const tecla={key:'k',code:'KeyK',windowsVirtualKeyCode:75,nativeVirtualKeyCode:75};
  await c('Input.dispatchKeyEvent',{type:'keyDown',...tecla});
  try {
    await capture('combate-real');
    await until('!!document.querySelector("#destinos button[data-obj]")');
  } finally {
    await c('Input.dispatchKeyEvent',{type:'keyUp',...tecla});
  }
  const limo=Modelos.criar().mapas.find(m=>m.id==='serra').objetos.find(o=>o.ref==='limo');
  assert.equal(await evaluate('!!document.querySelector(\'#destinos button[data-obj="'+limo.id+'"]\')'),false);
  await clicar('#jogar');
  await selecionar(false);
}
async function main() {
  const {targetId} = await c('Target.createTarget',{url:'about:blank'});
  session = (await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const domain of ['Page','Runtime','Log']) await c(domain+'.enable');
  await c('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
  await abrirEditor();
  await autoria();
  await editar();
  await capture('editor');
  await pomar();
  await guarda();
  await oficios();
  if (process.argv[2]) {
    await publicar(false);
    await abrirEditor();
    await publicar(true);
    await abrirEditor();
    await publicar(false,'#modelo4','Oficios-do-Vale');
    await abrirEditor();
    await publicar(false,'#modeloCindar','Cartas-da-Cidade');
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
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-estudio-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});



