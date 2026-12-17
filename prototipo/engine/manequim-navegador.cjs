/* Demonstração isolada. --imagem imprime uma placa em URL de dados. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const exe = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome'
].find(fs.existsSync);
if (!exe) throw Error('Defina CHROME_PATH para um navegador Chromium.');
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-manequim-'));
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
async function main() {
  const {targetId} = await c('Target.createTarget',{url:'about:blank'});
  session = (await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  for (const domain of ['Page','Runtime','Log']) await c(domain+'.enable');
  const fonte=nome=>fs.readFileSync(path.join(__dirname,'..',nome+'.js'),'utf8');
  const scripts=['aldeia-dados','rotinas-cidade','arcos-visuais','arsenal-visual','personagem-quadros',
    'piloto-catalogo','piloto-tecnicas','piloto-corpo','piloto-elementos','piloto-arte','elenco-articulado',
    'habitantes-animados','engine/manequim'];
  for(const arquivo of scripts) {
    const codigo=JSON.stringify(fonte(arquivo));
    await evaluate('(()=>{const s=document.createElement("script");s.textContent='+codigo+';document.head.append(s);return true;})()');
  }
  const perfis=['npc_mara','npc_pip','npc_alaric','npc_dagna','npc_sylveth','npc_mella','npc_renko','npc_thalindra'];
  const png=nome=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../arte/habitantes',nome+'.png')).toString('base64');
  const imagens=Object.fromEntries([...perfis,'oficios'].map(nome=>[nome,png(nome)]));
  const amostra=async imagens=>{
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=714;
    document.body.append(canvas);
    const c=canvas.getContext('2d'),folhas={};
    for(const [nome,url] of Object.entries(imagens)) {
      const imagem=new Image();
      imagem.src=url;
      await imagem.decode();
      folhas[nome]=imagem;
    }
    const E=ManequimEngine,H=HabitantesAnimados;
    const ator=(key,i,n)=>H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),
      distance:n,moving:true},H.porte(key,'town'),n/25);
    const verificar=(img,op)=>{
      const a=E.desenhar(c,op);
      if (!Object.values(a.pontos).flat().every(Number.isFinite)) throw Error('Encaixe inválido em '+op.dir);
      img.add(a.quadro);
    };
    const sequencia=new Set(),idle=new Set();
    await new Promise((ok,erro)=>{
      let inicio;
      const render=(t,agora)=>{
        inicio??=agora;
        if(agora-inicio<t) return requestAnimationFrame(ms=>render(t,ms));
        try {
          const andar=t<800, troca=t>=800&&t<1050;
          const op={x:90,y:95,altura:58,dir:andar?'downright':troca?'down':'up',acao:andar?'walk':'idle',
            fase:andar?t/800:(t-800)/2400,roupa:'tunica',capa:true};
          c.clearRect(0,0,180,140);
          verificar(andar?sequencia:idle,op);
          if(t>=3160) ok();
          else requestAnimationFrame(ms=>render(t+40,ms));
        } catch(e){erro(e);}
      };
      requestAnimationFrame(ms=>render(0,ms));
    });
    function placa(f) {
      c.fillStyle='#183238';c.fillRect(0,0,1024,714);
      c.fillStyle='#e0d8c1';c.fillRect(0,206,1024,173);
      c.fillStyle='#eadbb5';c.font='bold 14px sans-serif';c.textAlign='left';
      c.fillText('Vale dos Ventos   /   passo '+f+'   /   escala de jogo e ampliação',18,25);
      c.fillText('Elenco   /   referência da folha, corpo articulado e gesto do ofício',18,410);
      Piloto.dirs.forEach((dir,i)=>{
        const x=i*128+64;
        c.imageSmoothingEnabled=false;
        c.fillStyle='#c8f2e1';c.font='13px sans-serif';c.textAlign='center';
        c.fillText(dir,x,53);
        const op={x,y:150,altura:56,dir,acao:'walk',quadro:f,capa:true};
        E.desenhar(c,op);
        E.desenhar(c,{...op,y:345,altura:115});
        c.fillStyle='#597770';c.fillRect(x-35,153,70,1);
        c.fillRect(x-45,348,90,1);
        const key=Object.keys(folhas)[i],a=ator(key,i,f),img=folhas[key];
        const load=url=>folhas[url.split('/').at(-1).replace('.png','')];
        c.save();c.translate(x,506);if(a.flip)c.scale(-1,1);
        c.drawImage(img,a.frame%5*96,Math.floor(a.frame/5)*96,96,96,-40,-78,80,80);c.restore();
        E.civil(c,{...a,x,y:590,height:80},img,load);
        const atividade=RotinasCidade.profiles[key].work[0];
        E.civil(c,{...a,x,y:680,height:80,moving:false,activity:atividade,sinceStop:H.period(atividade)/3},img,load);
        c.fillStyle='#e2d7bc';c.fillText(key.slice(4),x,702);
      });
      return canvas.toDataURL('image/png');
    }
    return {passos:sequencia.size,repouso:idle.size,placa:placa(4)};
  };
  const resultado=await evaluate('('+amostra.toString()+')('+JSON.stringify(imagens)+')');
  assert.deepEqual(errors,[]);
  assert.equal(resultado.passos,20);
  assert.equal(resultado.repouso,12);
  if(process.argv.includes('--imagem')) console.log(resultado.placa);
  else console.log('PASS · 20 passos, 12 repousos, 8 direções e 8 perfis em Chromium.');
}
main().finally(async () => {
  session = undefined;
  if (proc.pid && proc.exitCode === null) {
    const timer = setTimeout(() => proc.kill(),4000);
    try { await c('Browser.close'); } catch {}
    await fechado;
    clearTimeout(timer);
  }
  if (path.dirname(path.resolve(profile)) !== path.resolve(os.tmpdir()) || !/^vaalara-manequim-[a-z0-9]{6}$/i.test(path.basename(profile))) throw Error("Perfil inválido");
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}).catch(erro => {
  console.error(erro,errors);
  process.exitCode = 1;
});


