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
const jogo=path.resolve(process.argv[2]),out=path.join(__dirname,'evidencia');
const tmp=null;
fs.mkdirSync(out,{recursive:true});
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-rotas-'));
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
  async function pagina(f){
    const url=pathToFileURL(f).href;
    const r=await c('Page.navigate',{url});if(r.errorText)throw Error(r.errorText);
    await until("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'");
  }
  const click=q=>evaluate('document.querySelector('+JSON.stringify(q)+').click()');
  const tem=q=>'!!document.querySelector('+JSON.stringify(q)+')';
  async function foto(nome){
    if(process.argv[3]==="casa"&&!nome.startsWith("final-"))return;
    await sleep(420);
    assert.deepEqual(errors,[]);
    const shot=await c('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,nome+'.png'),Buffer.from(shot.data,'base64'));
  }
  if(process.argv[3]==='modulos'){
    await pagina(jogo);
    const aba=k=>click('[data-aba='+k+']');
    const mudar=(q,v,i=0)=>evaluate(`(()=>{
      const a=document.querySelectorAll('${q}')[${i}];if(a.closest('details'))a.closest('details').open=true;
      a.value=${JSON.stringify(v)};a.dispatchEvent(new Event('change',{bubbles:true}));
      const erro=document.querySelector('#aviso.erro');if(erro)throw Error(erro.textContent);
    })()`);
    const campo=(k,v,i)=>mudar('[data-campo='+k+']',v,i);
    await click('#vazio');
    const rascunho=await evaluate(`(async()=>{
      const ant=HTMLAnchorElement.prototype.click;let url;
      HTMLAnchorElement.prototype.click=function(){url=this.href};
      try{await document.querySelector('#salvar').onclick()}finally{HTMLAnchorElement.prototype.click=ant}
      const texto=await (await fetch(url)).text();
      document.querySelector('#base').click();
      const d=new DataTransfer();d.items.add(new File([texto],'rascunho.json',{type:'application/json'}));
      const a=document.getElementById('arquivo');a.files=d.files;await a.onchange();
      return [JSON.parse(texto).tipo,document.querySelector('#ilha').length];
    })()`);
    assert.deepEqual(rascunho,['rascunho20',1]);await click('#base');
    await aba('ilhas');await mudar('#colunas',15);await mudar('#linhas',14);await mudar('#forma','natural');
    await click('#gerar');await click('#voltar');
    await aba('mundo');await campo('clima','neve');await campo('particula','petalas');
    await click('[data-mundo=pecas]');await mudar('#peca-mundo','malote');await campo('telha','#285497');await campo('janela','redonda');await campo('porta','dupla');
    await mudar('#peca-mundo','copa_correio_1');await campo('especie','pinheiro');await foto('20-inverno');
    await aba('poses');await click('#novo-clipe');await campo('gatilho','tecla1');await mudar('#junta','maoD');
    await mudar('#form input[min="-24"]',-5);await click('#nova-peca-pose');
    const xy=await evaluate("(()=>{const a=document.querySelector('#pixels-peca');a.scrollIntoView({block:'center'});const r=a.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...xy,button:'left',clickCount:1});
    await aba('itens');await click('#criar-item');await campo('nome','Pérola');await campo('inicial',2);
    await aba('regras');
    for(const tipo of ['desafio','missao','dialogo','acao','evento'])await click('[data-regra='+tipo+']');
    await campo('codigo','213');await campo('nome','Senha do cais',0);await campo('dar','i1');await campo('se','a1',1);
    await click('#etapa20');await campo('acao','a1');await campo('ordem','missao');
    await aba('voo');await campo('duracao',6);await campo('modo','gravidade');await click('#testar-voo');await until(tem('#pular-voo'));await click('#pular-voo');
    await aba('painel');await campo('projecao',.9);await campo('novo','Zarpar');await campo('diario','Registros');await campo('ouro','#a6ffa5');await campo('melodia','0 4 7 11 -');await campo('tom',3);await campo('passo','-12 -19');
    await evaluate("HTMLAnchorElement.prototype.click=function(){window.exportado=this.href}");
    await click('#publicar');
    const html=await evaluate('fetch(window.exportado).then(r=>r.text())');
    const local=path.join(profile,'experimento.html');fs.writeFileSync(local,html);await pagina(local);
    await until('document.querySelector("#novo").textContent==="Zarpar"');
    const proj=await evaluate('JSON.parse(document.querySelector("#projeto").textContent)');
    assert.equal(proj.poses20.player.clipes[0].quadros[0].maoD[0],-5);
    assert.ok(Object.keys(proj.poses20.player.pecas[0].pixels).length);
    assert.equal(proj.mundo20.pecas.malote.telha,'#285497');assert.equal(proj.voo20.duracao,6);
    await click('#novo');await click('#fechar');await click('#ir');
    await until(tem('[data-acao=abrir]'));await click('[data-acao=abrir]');await click('#fechar');
    assert.equal(await evaluate("document.querySelector('#meta').textContent"),'Senha do cais');
    await click('#ir');await until(tem('[data-acao="@resolver/a1/2"]'));
    for(const i of [2,1,3])await click('[data-acao="@resolver/a1/'+i+'"]');
    await click('#fechar');await click('#diario');
    assert.match(await evaluate("document.querySelector('#conteudo').innerText"),/Pérola × 3/);
    await foto('20-diario');assert.deepEqual(errors,[]);console.log('PASS experimento entre módulos');return;
  }
  if(process.argv[3]==='galeria50'){
    await pagina(jogo);
    for(const f of await evaluate('Array.from(document.links,a=>a.getAttribute("href"))'))assert.ok(fs.existsSync(path.join(path.dirname(jogo),f)),f);
    for(const id of ['town','cave','outra','farm']){
      await click('[data-area='+id+']');
      await until('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');
    }
    const comparacao={};
    for(const id of ['town','cave','outra','farm']){
      await click('[data-area='+id+']');
      const urls=await evaluate("['antiga','nova'].map(id=>document.getElementById(id).getAttribute('src'))");
      const imgs=urls.map(src=>'data:image/png;base64,'+fs.readFileSync(path.join(path.dirname(jogo),src)).toString('base64'));
      comparacao[id]=await evaluate('('+async function(urls){
        const pixels=[];
        let w,h;
        for(const src of urls){
          const img=new Image();img.src=src;await img.decode();
          if(w&&(w!==img.width||h!==img.height))throw Error('Dimensões diferentes');
          const cv=document.createElement('canvas');w=cv.width=img.width;h=cv.height=img.height;
          const g=cv.getContext('2d');g.drawImage(img,0,0);pixels.push(g.getImageData(0,0,w,h).data);
        }
        const [a,b]=pixels;let soma=0,distintos=0;
        for(let i=0;i<a.length;i+=4){
          const delta=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
          soma+=delta;if(delta)distintos++;
        }
        return {w,h,distintos,erroMedioRGB:+(soma/(3*w*h)).toFixed(3)};
      }.toString()+')('+JSON.stringify(imgs)+')');
    }
    fs.writeFileSync(path.join(path.dirname(jogo),'Comparacao.json'),JSON.stringify(comparacao,null,2));
    console.log(comparacao);
    await foto('50-galeria');return console.log('PASS galeria');
  }
  if(['guiaC','guiaO'].includes(process.argv[3]))return require('./aula51.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},process.argv[3]);
  if(['cindar51','orla51'].includes(process.argv[3]))return require('./provas51.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},process.argv[3]);
  if(process.argv[3]==='extrair53')return require('./extrair53.cjs')({evaluate});
  if(['referencia53','solo53','pintar52','torneio52','mina52','mina53','migrar51','atlas51','original53','original50','finais50','cindar50','orla50','jogo50','liberdade50','prova50','reabrir50'].includes(process.argv[3]))return require('./provas50.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},process.argv[3]);
  if(process.argv[3]==='galeria30')return require('./galeria30.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep});
  if(['jogar-campo','jogar-cabana','mobile30'].includes(process.argv[3]))return require('./ensaios30.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},process.argv[3]);
  if(['vale','campo','cabana'].includes(process.argv[3]))return require('./provas30.cjs')({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},process.argv[3]);
  if(process.argv[3]==='recriar')return require('./recriar20.cjs')({pagina,jogo,click,foto,evaluate,errors});
  if(process.argv[3]==='rostos'){
    await pagina(jogo);
    const folha=await evaluate(`(()=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=936;c.height=4*167;g.imageSmoothingEnabled=false;
      const dirs=['down','downright','right','upright','up','upleft','left','downleft'];
      for(let j=0;j<4;j++){
        g.fillStyle=j%2?'#193546':'#e8d4ab';g.fillRect(0,j*167,936,167);
        const visual=Object.values(JSON.parse(document.querySelector('#projeto').textContent).elenco)[j];
        const aberto=RostosDoVale.obter(j,0,visual),fechado=RostosDoVale.obter(j,4.04-j*.71,visual);
        if(aberto!==RostosDoVale.obter(j,.116,visual)||fechado===aberto)throw Error('Cache ou piscada '+j);
        const pixels=t=>{
          const {imagem,vistas}=t.cabeca;
          return imagem.getContext('2d').getImageData(...vistas.down.slice(0,4)).data;
        };
        const a=pixels(aberto),b=pixels(fechado);
        if(!a.some((n,i)=>n!==b[i]))throw Error('Olhos imóveis '+j);
        for(const d of dirs){
          if(!aberto.cabeca.vistas[d])throw Error('Faltou '+d);
        }
        dirs.forEach((d,i)=>VistaRotas.pessoa(g,53+i*104,j*167+151,j,.116,true,d,135,null,undefined,visual));
        VistaRotas.pessoa(g,882,j*167+110,j,.116,true,'downright',62,null,undefined,visual);
      }
      return c.toDataURL();
    })()`);
    const nome=process.argv[4]||'rostos';
    assert.match(nome,/^[a-z0-9-]+$/);
    fs.writeFileSync(path.join(out,nome+'.png'),Buffer.from(folha.split(',')[1],'base64'));
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv[3]==='criador'){
    await pagina(jogo);await click('[data-aba=elenco]');
    const mudar=(q,v)=>evaluate(`(()=>{const e=document.querySelector('${q}');e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'));})()`);
    const baixar=async q=>evaluate(`(async()=>{
      const ant=HTMLAnchorElement.prototype.click;
      let u;HTMLAnchorElement.prototype.click=function(){u=this.href};
      try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=ant}
      return (await fetch(u)).text();
    })()`);
    const abrir=(q,dados)=>evaluate(`(async()=>{
      const a=document.querySelector('${q}'),d=new DataTransfer();
      d.items.add(new File([${JSON.stringify(dados)}],'teste.json',{type:'application/json'}));
      a.files=d.files;await a.onchange();
    })()`);
    await click('#duplicar-ator');await mudar('[data-campo=nome]','Lia');
    const visual={formato:'fino',olhos:'grandes',iris:'#55a8db',sobrancelhas:'inclinadas',nariz:'longo',boca:'aberta',expressao:'alegre',piscar:2,pele:'#c47850',cabelo:'#533171',penteado:'trancas',acessorio:'coroa',tecido:'#398977',roupa:'manto'};
    for(const [k,v] of Object.entries(visual))await mudar('[data-traco='+k+']',v);
    await mudar('[data-medida=legs]',125);
    await click('#voltar');await click('#refazer');
    await mudar('#direcao','down');
    await foto('criador');
    const arquivo=await baixar('#exportar-ator'),a=JSON.parse(arquivo);
    assert.equal(a.medidas.legs,1.25);
    for(const [k,v] of Object.entries(visual))assert.equal(a.visual[k],v);
    const projeto=JSON.parse(await baixar('#salvar'));
    assert.deepEqual(projeto.elenco.player,require('./vale.json').elenco.player);
    await click('#novo');await click('[data-aba=elenco]');await click('#criar-ator');
    await abrir('#arquivo-ator',arquivo);
    assert.deepEqual(JSON.parse(await baixar('#exportar-ator')),a);
    await click('#aplicar-ator');
    await mudar('#perfil','modelo2');await click('#inserir-ator');
    const novo=JSON.parse(await baixar('#salvar'));
    const m=novo.mapas[0];
    const i=novo.inicio.i+1;
    await evaluate(`(()=>{
      const m=${JSON.stringify(m)},c=document.querySelector('#mapa'),r=c.getBoundingClientRect();
      const cam=VistaRotas.camera(m,c.width,c.height),[x,y]=Paisagem.pos(m,${i});
      c.onpointerup({clientX:r.x+(cam.x+x*cam.k)*r.width/c.width,clientY:r.y+(cam.y+y*cam.k)*r.height/c.height});
    })()`);
    const salvo=await baixar('#salvar'),q=JSON.parse(salvo);
    const npc=q.mapas[0].objetos.find(o=>o.nome==='Lia');
    assert.ok(npc,await evaluate("document.getElementById('aviso').textContent"));
    assert.deepEqual(q.elenco[npc.id],a.visual);
    assert.deepEqual(q.elenco.player,{...a.visual,nome:'Sol'});
    await click('#base');await abrir('#arquivo',salvo);
    assert.deepEqual(JSON.parse(await baixar('#salvar')),q);
    const destino=path.join(profile,'elenco.html');
    fs.writeFileSync(destino,await baixar('#publicar'));await pagina(destino);
    assert.deepEqual(await evaluate("JSON.parse(document.getElementById('projeto').textContent).elenco"),q.elenco);
    await click('#novo');await click('#fechar');await foto('elenco-publicado');
    assert.deepEqual(errors,[]);console.log('PASS edição, cópia, histórico, intercâmbio, inserção, publicação');return;
  }
  if(process.argv[3]==='editor'){
    await pagina(jogo);await until(tem('[data-campo=titulo]'));await foto('editor');
    const mudar=(q,valor)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(q)});e.value=${JSON.stringify(valor)};e.dispatchEvent(new Event("change"));})()`);
    await click('[data-aba=elenco]');
    await evaluate(`(()=>{
      const a=document.querySelector('[data-medida=arms]');a.value=127;
      a.dispatchEvent(new Event('input'));a.dispatchEvent(new Event('change'));
    })()`);
    await foto('elenco');
    for(const limite of [80,140]){
      await evaluate(`for(const a of document.querySelectorAll('[data-medida]')){a.value=${limite};a.dispatchEvent(new Event('input'));a.dispatchEvent(new Event('change'))}`);
      await foto('medidas-'+limite);
    }
    const lido=await evaluate(`(async()=>{
      const dados={npc_brumdar:{legs:1.27,chest:1,waist:1.06,hem:1.16,arms:1.16}};
      const d=new DataTransfer();
      d.items.add(new File([JSON.stringify(dados)],'medidas.json',{type:'application/json'}));
      const f=document.getElementById('tabela-medidas');f.files=d.files;await f.onchange();
      const anterior=HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click=function(){window.perfilUrl=this.href};
      [...document.querySelectorAll('#form button')].find(b=>b.textContent==='Exportar este ID').click();
      HTMLAnchorElement.prototype.click=anterior;
      return (await fetch(window.perfilUrl)).json();
    })()`);
    assert.deepEqual(lido,{npc_brumdar:{legs:1.27,chest:1,waist:1.06,hem:1.16,arms:1.16}});
    await click('#novo');
    assert.equal(await evaluate('document.querySelector("#ilha").length'),2);
    await mudar('[data-campo=titulo]','Rotas do poente');
    await click('[data-aba=ilhas]');
    await click('#clonar-ilha');
    assert.equal(await evaluate('document.querySelector("#ilha").length'),3);
    await mudar('[data-campo=nome]','Costa do poente');
    await click('#voltar');await click('#refazer');
    await click('#testar');await sleep(850);
    await foto('previateste');
    await click('#parar');
    await evaluate('HTMLAnchorElement.prototype.click=function(){window.recemPublicado=this.href}');
    await click('#publicar');
    const html=await evaluate('fetch(window.recemPublicado).then(r=>r.text())');
    const destino=path.join(profile,'previa-exportada.html');
    fs.writeFileSync(destino,html);
    await pagina(destino);await until('document.title==="Rotas do poente"');
    assert.equal(await evaluate("JSON.parse(document.getElementById('projeto').textContent).mapas[1].nome"),'Costa do poente');
    await click('#novo');await click('#fechar');await foto('campanha-curta');
    assert.deepEqual(errors,[]);console.log('PASS projeto novo, 3 ilhas, alterar, testar, desfazer, exportar e abrir');return;
  }
  if(process.argv[3]==='mobile'){
    await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await c('Emulation.setTouchEmulationEnabled',{enabled:true});
    const toque=async pos=>{
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});
      await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    };
    const tocar=async q=>toque(await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(q)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`));
    await pagina(jogo);
    await foto('capa-mobile');await tocar('#novo');await until(tem('[data-tipo=abertura]'));
    await tocar('#fechar');await sleep(300);await foto('ilha-mobile');
    const pos=await evaluate(`(()=>{const m=JSON.parse(document.querySelector('#projeto').textContent).mapas[0],cam=VistaRotas.camera(m,innerWidth,innerHeight);const o=m.objetos.find(o=>o.tipo==='correio'),[x,y]=Paisagem.pos(m,o.i);return {x:cam.x+x*cam.k,y:cam.y+(y-30)*cam.k};})()`);
    await toque(pos);await until(tem('[data-objeto=malote]'));
    await tocar('[data-acao=abrir]');await sleep(700);await foto('entrega-mobile');
    assert.deepEqual(errors,[]);console.log('PASS toque emulado e acesso direto ao correio');return;
  }
  const finalNome=process.argv[3];
  const jogoAtivo='!document.getElementById("hud").hidden',livre='document.getElementById("fundo").hidden';
  await pagina(jogo);await until('!document.getElementById("novo").disabled');
  if(finalNome!=='casa')await foto('capa');
  await click('#novo');await until(tem('[data-tipo=abertura]'));await foto('abertura');
  await click('#fechar');await foto('correio');
  const p=await evaluate("JSON.parse(document.getElementById('projeto').textContent)");
  const final=process.argv[3]||'rede';
  const roteiro=require('./motor-roteiro.cjs').roteiro(p,final==='rapido'?'rede':final);
  for(const [n,{objeto,id}] of roteiro.entries()){
    const ja=await evaluate("!"+livre+' && document.getElementById("janela").dataset.tipo==="objeto" && document.getElementById("janela").dataset.objeto==='+JSON.stringify(objeto));
    if(!ja){
      if(!await evaluate(livre))await click('#fechar');
      await click('#ir');
      await until('!'+livre+' && document.getElementById("janela").dataset.objeto==='+JSON.stringify(objeto));
    }
    if(n===0)await foto('carta');
    if(n===1&&final==='rapido')return;
    const q='button[data-acao="'+id+'"]';
    await until(tem(q+':enabled'));await click(q);
    if(id.startsWith('voar_')){
      await until(tem('#pular-voo'));
      if(final==='rede'&&id==='voar_sal'){
        await sleep(3200);await foto('voo');await sleep(11500);
      }else await click('#pular-voo');
      await until('!document.getElementById("voo-postal")');
      await sleep(800);await foto(id.slice(5));
      if(id==='voar_sal'){
        await c('Page.reload');await sleep(550);
        await until('!document.getElementById("continuar").hidden');
        await click('#continuar');await until(jogoAtivo);
        assert.equal(await evaluate('document.getElementById("ilha").textContent'),p.mapas[1].nome);
      }
    }
  }
  await until(tem('[data-tipo=fim]'));await foto('final-'+final);
  const nome=await evaluate('document.getElementById("titulo").textContent');
  assert.equal(nome,p.mapas.at(-1).objetos.find(o=>o.tipo==='farol').finais.find(o=>o.id===final).titulo);
  console.log('PASS',nome,roteiro.length,'ações');
  assert.deepEqual(errors,[]);
}
main().finally(async () => {
  session = undefined;
  if (proc.pid && proc.exitCode === null) {
    const timer = setTimeout(() => proc.kill(),4000);
    try { await c('Browser.close'); } catch {}
    await fechado;
    clearTimeout(timer);
  }
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-rotas-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  if(tmp && path.dirname(tmp)===path.resolve(os.tmpdir()) && /^vaalara-previa-[a-z0-9]{6}$/i.test(path.basename(tmp))) fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});


